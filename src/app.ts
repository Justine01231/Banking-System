import * as readline from "readline";
import { Customer, Session, AccountType, Currency, AccountStatus } from "./types";
import * as logger from "./utils/logger";
import * as auth from "./services/authService";
import * as customerSvc from "./services/customerService";
import * as accountSvc from "./services/accountService";
import * as txSvc from "./services/transactionService";
import * as adminSvc from "./services/adminService";
import {
  isValidEmail,
  isValidPhone,
  isValidName,
  isValidAmount,
  isValidPassword,
  isValidZipCode,
} from "./utils/validators";
import {
  formatCurrency,
  formatDate,
  maskAccountNumber,
} from "./utils/helpers";
import {
  APP_NAME,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
} from "./config/constants";

export class BankApp {
  private rl: readline.Interface;
  private session: Session | null = null;
  private currentCustomer: Customer | null = null;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  }

  private prompt(question: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(question, (answer) => resolve(answer.trim()));
    });
  }

  private async promptRequired(
    label: string,
    validator?: (v: string) => boolean,
    errorMsg?: string
  ): Promise<string> {
    while (true) {
      const val = await this.prompt(`  ${label}: `);
      if (!val) {
        logger.warn("This field is required.");
        continue;
      }
      if (validator && !validator(val)) {
        logger.warn(errorMsg ?? "Invalid input. Please try again.");
        continue;
      }
      return val;
    }
  }


  private seedAdmin(): void {
    const result = auth.register(
      "Admin",
      "Metro",
      ADMIN_EMAIL,
      "09000000000",
      ADMIN_PASSWORD,
      { street: "HQ", city: "Manila", province: "Metro Manila", zipCode: "1000" },
      "admin"
    );
    if (result.success) {
      logger.info(`Admin account seeded: ${ADMIN_EMAIL}`);
    }
  }


  async start(): Promise<void> {
    logger.banner();
    logger.info(`Welcome to ${APP_NAME}`);
    this.seedAdmin();
    await this.mainMenu();
    this.rl.close();
  }


  private async mainMenu(): Promise<void> {
    while (true) {
      logger.header("Main Menu");
      logger.menuOption("1", "Login");
      logger.menuOption("2", "Register");
      logger.menuOption("0", "Exit");
      const choice = await this.prompt("\n  Choose an option: ");

      switch (choice) {
        case "1": await this.handleLogin(); break;
        case "2": await this.handleRegister(); break;
        case "0":
          logger.info("Thank you for using Metro Digital Bank. Goodbye!");
          return;
        default:
          logger.warn("Invalid option. Please try again.");
      }
    }
  }


  private async handleLogin(): Promise<void> {
    logger.header("Login");
    const email    = await this.promptRequired("Email");
    const password = await this.promptRequired("Password");

    const result = auth.login(email, password);
    if (!result.success || !result.data) {
      logger.error(result.message);
      return;
    }

    this.session = result.data.session;
    this.currentCustomer = result.data.customer;
    logger.success(`Welcome back, ${this.currentCustomer.firstName}!`);

    if (this.currentCustomer.role === "admin") {
      await this.adminDashboard();
    } else {
      await this.customerDashboard();
    }

    this.session = null;
    this.currentCustomer = null;
  }

  private async handleRegister(): Promise<void> {
    logger.header("Create Account");
    const firstName = await this.promptRequired("First Name", isValidName, "Name must be at least 2 chars, letters/spaces/hyphens only.");
    const lastName  = await this.promptRequired("Last Name",  isValidName, "Name must be at least 2 chars, letters/spaces/hyphens only.");
    const email     = await this.promptRequired("Email",      isValidEmail, "Invalid email format.");
    const phone     = await this.promptRequired("Phone (09xxxxxxxxx or +639xxxxxxxxx)", isValidPhone, "Invalid Philippine phone number.");

    let password = "";
    while (true) {
      password       = await this.promptRequired("Password (min 6 chars)", isValidPassword, "Password must be at least 6 characters.");
      const confirm  = await this.promptRequired("Confirm Password");
      if (password !== confirm) { logger.warn("Passwords do not match."); continue; }
      break;
    }

    logger.info("Enter your address:");
    const street   = await this.promptRequired("  Street");
    const city     = await this.promptRequired("  City");
    const province = await this.promptRequired("  Province");
    const zipCode  = await this.promptRequired("  Zip Code", isValidZipCode, "Zip code must be exactly 4 digits.");

    const result = auth.register(firstName, lastName, email, phone, password, {
      street, city, province, zipCode,
    });

    if (!result.success) { logger.error(result.message); return; }
    logger.success(`Account created for ${firstName} ${lastName}. You may now log in.`);
  }

  // ─── Customer Dashboard ─────────────────────────────────────────────────────
  private async customerDashboard(): Promise<void> {
    while (true) {
      logger.header(`Customer Dashboard — ${this.currentCustomer!.firstName} ${this.currentCustomer!.lastName}`);
      logger.menuOption("1", "View My Accounts");
      logger.menuOption("2", "Open New Account");
      logger.menuOption("3", "Deposit");
      logger.menuOption("4", "Withdraw");
      logger.menuOption("5", "Transfer Funds");
      logger.menuOption("6", "Transaction History");
      logger.menuOption("7", "Account Details");
      logger.menuOption("8", "Apply Interest");
      logger.menuOption("9", "My Profile");
      logger.menuOption("P", "Change Password");
      logger.menuOption("0", "Logout");

      const choice = (await this.prompt("\n  Choose an option: ")).toUpperCase();
      switch (choice) {
        case "1": await this.viewMyAccounts(); break;
        case "2": await this.openNewAccount(); break;
        case "3": await this.doDeposit(); break;
        case "4": await this.doWithdraw(); break;
        case "5": await this.doTransfer(); break;
        case "6": await this.viewTransactionHistory(); break;
        case "7": await this.viewAccountDetails(); break;
        case "8": await this.doApplyInterest(); break;
        case "9": await this.viewProfile(); break;
        case "P": await this.changePassword(); break;
        case "0":
          auth.logout(this.session!.token);
          logger.success("You have been logged out.");
          return;
        default:
          logger.warn("Invalid option.");
      }
    }
  }

  // ─── View My Accounts ───────────────────────────────────────────────────────
  private async viewMyAccounts(): Promise<void> {
    logger.header("My Accounts");
    const res = accountSvc.getCustomerAccounts(this.currentCustomer!.id);
    if (!res.data || res.data.length === 0) {
      logger.info("You have no accounts yet."); return;
    }
    for (const acc of res.data) {
      console.log("");
      logger.table("Account Number:", maskAccountNumber(acc.accountNumber));
      logger.table("Type:",           acc.accountType.toUpperCase());
      logger.table("Balance:",        formatCurrency(acc.balance, acc.currency));
      logger.table("Status:",         acc.status.toUpperCase());
      if (acc.interestRate !== undefined)
        logger.table("Interest Rate:", `${(acc.interestRate * 100).toFixed(2)}% p.a.`);
      if (acc.overdraftLimit !== undefined)
        logger.table("Overdraft Limit:", formatCurrency(acc.overdraftLimit, acc.currency));
    }
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Open New Account ───────────────────────────────────────────────────────
  private async openNewAccount(): Promise<void> {
    logger.header("Open New Account");
    logger.menuOption("1", "Savings  (min PHP 500)");
    logger.menuOption("2", "Checking (min PHP 1,000)");
    logger.menuOption("3", "Business (min PHP 5,000)");
    const typeChoice = await this.prompt("\n  Account type: ");
    const typeMap: Record<string, AccountType> = { "1": "savings", "2": "checking", "3": "business" };
    const accountType = typeMap[typeChoice];
    if (!accountType) { logger.warn("Invalid choice."); return; }

    logger.menuOption("1", "PHP"); logger.menuOption("2", "USD"); logger.menuOption("3", "EUR");
    const currChoice = await this.prompt("\n  Currency: ");
    const currMap: Record<string, Currency> = { "1": "PHP", "2": "USD", "3": "EUR" };
    const currency = currMap[currChoice];
    if (!currency) { logger.warn("Invalid currency."); return; }

    const amtStr = await this.promptRequired("Initial Deposit", isValidAmount, "Enter a valid positive amount.");
    const initialDeposit = parseFloat(amtStr);
    const ownerName = `${this.currentCustomer!.firstName} ${this.currentCustomer!.lastName}`;

    const res = accountSvc.createAccount(this.currentCustomer!.id, ownerName, accountType, currency, initialDeposit);
    if (!res.success || !res.data) { logger.error(res.message); return; }
    logger.success(res.message);
    logger.table("Account Number:", res.data.accountNumber);
    logger.table("Balance:",        formatCurrency(res.data.balance, res.data.currency));
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Pick an account helper ──────────────────────────────────────────────────
  private async pickAccount(): Promise<string | null> {
    const res = accountSvc.getCustomerAccounts(this.currentCustomer!.id);
    if (!res.data || res.data.length === 0) { logger.info("No accounts found."); return null; }
    logger.info("Your accounts:");
    res.data.forEach((a, i) => {
      logger.menuOption(String(i + 1), `${a.accountNumber} | ${formatCurrency(a.balance, a.currency)} | ${a.status}`);
    });
    const idx = parseInt(await this.prompt("\n  Select account: ")) - 1;
    if (isNaN(idx) || idx < 0 || idx >= res.data.length) { logger.warn("Invalid selection."); return null; }
    return res.data[idx]!.accountNumber;
  }

  // ─── Deposit ─────────────────────────────────────────────────────────────────
  private async doDeposit(): Promise<void> {
    logger.header("Deposit");
    const accNum = await this.pickAccount();
    if (!accNum) return;
    const amtStr = await this.promptRequired("Amount", isValidAmount, "Enter a valid positive amount.");
    const desc   = await this.prompt("  Description (optional): ");
    const res = txSvc.deposit(accNum, parseFloat(amtStr), desc || undefined);
    res.success ? logger.success(res.message) : logger.error(res.message);
    if (res.data) logger.table("New Balance:", res.data.balanceAfter.toFixed(2));
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Withdraw ────────────────────────────────────────────────────────────────
  private async doWithdraw(): Promise<void> {
    logger.header("Withdraw");
    const accNum = await this.pickAccount();
    if (!accNum) return;
    const amtStr = await this.promptRequired("Amount", isValidAmount, "Enter a valid positive amount.");
    const desc   = await this.prompt("  Description (optional): ");
    const res = txSvc.withdraw(accNum, parseFloat(amtStr), desc || undefined);
    res.success ? logger.success(res.message) : logger.error(res.message);
    if (res.data) logger.table("New Balance:", res.data.balanceAfter.toFixed(2));
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Transfer ────────────────────────────────────────────────────────────────
  private async doTransfer(): Promise<void> {
    logger.header("Transfer Funds");
    const fromAccNum = await this.pickAccount();
    if (!fromAccNum) return;

    const toAccNum = await this.promptRequired("Recipient Account Number");
    const toRes = accountSvc.getAccountByNumber(toAccNum);
    if (!toRes.success || !toRes.data) { logger.error("Recipient account not found."); return; }
    logger.info(`Recipient: ${toRes.data.ownerName} (${maskAccountNumber(toAccNum)})`);
    const confirm = await this.prompt("  Confirm transfer? (y/n): ");
    if (confirm.toLowerCase() !== "y") { logger.info("Transfer cancelled."); return; }

    const amtStr = await this.promptRequired("Amount", isValidAmount, "Enter a valid positive amount.");
    const desc   = await this.prompt("  Description (optional): ");
    const res = txSvc.transfer(fromAccNum, toAccNum, parseFloat(amtStr), desc || undefined);
    res.success ? logger.success(res.message) : logger.error(res.message);
    if (res.data) logger.table("Your New Balance:", res.data.balanceAfter.toFixed(2));
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Transaction History ─────────────────────────────────────────────────────
  private async viewTransactionHistory(): Promise<void> {
    logger.header("Transaction History");
    const accNum = await this.pickAccount();
    if (!accNum) return;
    const limitStr = await this.prompt("  Number of records (Enter for all): ");
    const limit = limitStr ? parseInt(limitStr) : undefined;
    const res = txSvc.getTransactionHistory(accNum, limit);
    if (!res.data || res.data.length === 0) { logger.info("No transactions found."); return; }
    for (const tx of res.data) {
      const indicator = tx.type === "deposit" ? "+" : "-";
      console.log(`\n  ${indicator} ${tx.type.toUpperCase()} | ${formatCurrency(tx.amount, tx.currency)} | ${formatDate(tx.timestamp)}`);
      if (tx.description) console.log(`    ${tx.description}`);
      logger.table("    Balance After:", formatCurrency(tx.balanceAfter, tx.currency));
      logger.table("    Reference:",     tx.reference);
    }
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Account Details ─────────────────────────────────────────────────────────
  private async viewAccountDetails(): Promise<void> {
    logger.header("Account Details");
    const accNum = await this.pickAccount();
    if (!accNum) return;
    const res = accountSvc.getAccountSummary(accNum);
    if (!res.success || !res.data) { logger.error(res.message); return; }
    const { account: acc, transactionCount } = res.data;
    logger.table("Account Number:",   acc.accountNumber);
    logger.table("Owner:",            acc.ownerName);
    logger.table("Type:",             acc.accountType.toUpperCase());
    logger.table("Currency:",         acc.currency);
    logger.table("Balance:",          formatCurrency(acc.balance, acc.currency));
    logger.table("Status:",           acc.status.toUpperCase());
    if (acc.interestRate !== undefined)  logger.table("Interest Rate:", `${(acc.interestRate * 100).toFixed(2)}% p.a.`);
    if (acc.overdraftLimit !== undefined) logger.table("Overdraft Limit:", formatCurrency(acc.overdraftLimit, acc.currency));
    logger.table("Transactions:",     String(transactionCount));
    logger.table("Opened:",           formatDate(acc.createdAt));
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Apply Interest ───────────────────────────────────────────────────────────
  private async doApplyInterest(): Promise<void> {
    logger.header("Apply Monthly Interest");
    const res = accountSvc.getCustomerAccounts(this.currentCustomer!.id);
    const savings = (res.data ?? []).filter((a) => a.accountType === "savings" && a.status === "active");
    if (savings.length === 0) { logger.info("You have no active savings accounts."); return; }
    savings.forEach((a, i) => logger.menuOption(String(i + 1), `${a.accountNumber} | ${formatCurrency(a.balance, a.currency)}`));
    const idx = parseInt(await this.prompt("\n  Select account: ")) - 1;
    if (isNaN(idx) || idx < 0 || idx >= savings.length) { logger.warn("Invalid."); return; }
    const result = accountSvc.applyInterest(savings[idx]!.accountNumber);
    result.success ? logger.success(result.message) : logger.error(result.message);
    if (result.data) logger.table("New Balance:", formatCurrency(result.data.balance, result.data.currency));
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Profile ─────────────────────────────────────────────────────────────────
  private async viewProfile(): Promise<void> {
    logger.header("My Profile");
    const c = this.currentCustomer!;
    logger.table("Name:",    `${c.firstName} ${c.lastName}`);
    logger.table("Email:",   c.email);
    logger.table("Phone:",   c.phone);
    logger.table("Address:", `${c.address.street}, ${c.address.city}, ${c.address.province} ${c.address.zipCode}`);
    logger.table("Member Since:", formatDate(c.createdAt));
    console.log("");
    logger.menuOption("1", "Update Phone");
    logger.menuOption("2", "Update Address");
    logger.menuOption("0", "Back");
    const choice = await this.prompt("\n  Choose: ");
    if (choice === "1") {
      const phone = await this.promptRequired("New Phone", isValidPhone, "Invalid PH phone number.");
      customerSvc.updateCustomerProfile(c.id, { phone });
      logger.success("Phone updated.");
    } else if (choice === "2") {
      const street   = await this.promptRequired("Street");
      const city     = await this.promptRequired("City");
      const province = await this.promptRequired("Province");
      const zipCode  = await this.promptRequired("Zip Code", isValidZipCode, "Must be 4 digits.");
      customerSvc.updateCustomerProfile(c.id, { address: { street, city, province, zipCode } });
      logger.success("Address updated.");
    }
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Change Password ──────────────────────────────────────────────────────────
  private async changePassword(): Promise<void> {
    logger.header("Change Password");
    const oldPass = await this.promptRequired("Current Password");
    let newPass = "";
    while (true) {
      newPass       = await this.promptRequired("New Password (min 6 chars)", isValidPassword, "Minimum 6 characters.");
      const confirm = await this.promptRequired("Confirm New Password");
      if (newPass !== confirm) { logger.warn("Passwords do not match."); continue; }
      break;
    }
    const res = auth.changePassword(this.currentCustomer!.email, oldPass, newPass);
    res.success ? logger.success(res.message) : logger.error(res.message);
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Admin Dashboard ─────────────────────────────────────────────────────────
  private async adminDashboard(): Promise<void> {
    while (true) {
      logger.header("Admin Dashboard");
      logger.menuOption("1", "System Statistics");
      logger.menuOption("2", "View All Customers");
      logger.menuOption("3", "Search Customers");
      logger.menuOption("4", "View All Accounts");
      logger.menuOption("5", "View All Transactions");
      logger.menuOption("6", "Freeze / Unfreeze Account");
      logger.menuOption("7", "Close Account");
      logger.menuOption("0", "Logout");

      const choice = await this.prompt("\n  Choose an option: ");
      switch (choice) {
        case "1": await this.adminViewStats(); break;
        case "2": await this.adminViewCustomers(); break;
        case "3": await this.adminSearchCustomers(); break;
        case "4": await this.adminViewAccounts(); break;
        case "5": await this.adminViewTransactions(); break;
        case "6": await this.adminToggleFreeze(); break;
        case "7": await this.adminCloseAccount(); break;
        case "0":
          auth.logout(this.session!.token);
          logger.success("Admin logged out.");
          return;
        default:
          logger.warn("Invalid option.");
      }
    }
  }

  // ─── Admin: Stats ─────────────────────────────────────────────────────────────
  private async adminViewStats(): Promise<void> {
    logger.header("System Statistics");
    const res = adminSvc.getSystemStats();
    if (!res.data) return;
    const s = res.data;
    logger.table("Total Customers:",    String(s.totalCustomers));
    logger.table("Total Accounts:",     String(s.totalAccounts));
    logger.table("  Active:",           String(s.activeAccounts));
    logger.table("  Frozen:",           String(s.frozenAccounts));
    logger.table("  Closed:",           String(s.closedAccounts));
    logger.table("Total Transactions:", String(s.totalTransactions));
    logger.table("Total Deposits:",     s.totalDeposits.toFixed(2));
    logger.table("Total Withdrawals:",  s.totalWithdrawals.toFixed(2));
    logger.table("Total Transfers:",    s.totalTransfers.toFixed(2));
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Admin: Customers ──────────────────────────────────────────────────────────
  private async adminViewCustomers(): Promise<void> {
    logger.header("All Customers");
    const res = customerSvc.getAllCustomers();
    if (!res.data || res.data.length === 0) { logger.info("No customers registered yet."); return; }
    for (const c of res.data) {
      console.log("");
      logger.table("Name:",  `${c.firstName} ${c.lastName}`);
      logger.table("Email:", c.email);
      logger.table("Phone:", c.phone);
      logger.table("Accounts:", String(c.accountIds.length));
      logger.table("Joined:",   formatDate(c.createdAt));
    }
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Admin: Search ─────────────────────────────────────────────────────────────
  private async adminSearchCustomers(): Promise<void> {
    logger.header("Search Customers");
    const query = await this.promptRequired("Search (name or email)");
    const res = customerSvc.searchCustomers(query);
    if (!res.data || res.data.length === 0) { logger.info("No results found."); return; }
    for (const c of res.data) {
      console.log("");
      logger.table("Name:",  `${c.firstName} ${c.lastName}`);
      logger.table("Email:", c.email);
      logger.table("Phone:", c.phone);
    }
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Admin: All Accounts ──────────────────────────────────────────────────────
  private async adminViewAccounts(): Promise<void> {
    logger.header("All Accounts");
    logger.menuOption("1", "All"); logger.menuOption("2", "Active");
    logger.menuOption("3", "Frozen"); logger.menuOption("4", "Closed");
    const f = await this.prompt("\n  Filter: ");
    const filterMap: Record<string, AccountStatus | undefined> = { "1": undefined, "2": "active", "3": "frozen", "4": "closed" };
    const filter = filterMap[f];
    const res = accountSvc.getAllAccounts(filter);
    if (!res.data || res.data.length === 0) { logger.info("No accounts found."); return; }
    for (const a of res.data) {
      console.log("");
      logger.table("Account:", a.accountNumber);
      logger.table("Owner:",   a.ownerName);
      logger.table("Type:",    a.accountType.toUpperCase());
      logger.table("Balance:", formatCurrency(a.balance, a.currency));
      logger.table("Status:",  a.status.toUpperCase());
    }
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Admin: All Transactions ───────────────────────────────────────────────────
  private async adminViewTransactions(): Promise<void> {
    logger.header("All Transactions (Latest 20)");
    const res = txSvc.getAllTransactions();
    const txs = (res.data ?? []).slice(0, 20);
    if (txs.length === 0) { logger.info("No transactions yet."); return; }
    for (const tx of txs) {
      console.log(`\n  ${tx.type.toUpperCase()} | ${formatCurrency(tx.amount, tx.currency)} | ${formatDate(tx.timestamp)}`);
      if (tx.fromAccountNumber) logger.table("    From:", maskAccountNumber(tx.fromAccountNumber));
      if (tx.toAccountNumber)   logger.table("    To:",   maskAccountNumber(tx.toAccountNumber));
      logger.table("    Ref:", tx.reference);
    }
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Admin: Freeze/Unfreeze ───────────────────────────────────────────────────
  private async adminToggleFreeze(): Promise<void> {
    logger.header("Freeze / Unfreeze Account");
    const accNum = await this.promptRequired("Account Number");
    const res = accountSvc.getAccountByNumber(accNum);
    if (!res.success || !res.data) { logger.error(res.message); return; }
    const acc = res.data;
    logger.table("Account:", acc.accountNumber);
    logger.table("Owner:",   acc.ownerName);
    logger.table("Status:",  acc.status.toUpperCase());

    if (acc.status === "closed") { logger.warn("Cannot modify a closed account."); return; }
    const newStatus: AccountStatus = acc.status === "frozen" ? "active" : "frozen";
    const confirm = await this.prompt(`  Set status to ${newStatus.toUpperCase()}? (y/n): `);
    if (confirm.toLowerCase() !== "y") { logger.info("Cancelled."); return; }

    const updateRes = accountSvc.updateAccountStatus(accNum, newStatus);
    updateRes.success ? logger.success(updateRes.message) : logger.error(updateRes.message);
    await this.prompt("\n  Press Enter to continue...");
  }

  // ─── Admin: Close Account ─────────────────────────────────────────────────────
  private async adminCloseAccount(): Promise<void> {
    logger.header("Close Account");
    const accNum = await this.promptRequired("Account Number");
    const res = accountSvc.getAccountByNumber(accNum);
    if (!res.success || !res.data) { logger.error(res.message); return; }
    const acc = res.data;
    logger.table("Account:", acc.accountNumber);
    logger.table("Owner:",   acc.ownerName);
    logger.table("Balance:", formatCurrency(acc.balance, acc.currency));
    logger.table("Status:",  acc.status.toUpperCase());

    if (acc.balance !== 0) {
      logger.error("Account must have zero balance before closing.");
      return;
    }
    const confirm = await this.prompt("  Confirm closure? (y/n): ");
    if (confirm.toLowerCase() !== "y") { logger.info("Cancelled."); return; }

    const closeRes = accountSvc.updateAccountStatus(accNum, "closed");
    closeRes.success ? logger.success(closeRes.message) : logger.error(closeRes.message);
    await this.prompt("\n  Press Enter to continue...");
  }
}
