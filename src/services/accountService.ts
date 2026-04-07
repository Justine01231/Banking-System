import db from "../data/database";
import {
  generateId,
  generateAccountNumber,
  ok,
  fail,
  formatCurrency,
} from "../utils/helpers";
import {
  Account,
  AccountType,
  AccountStatus,
  BankResponse,
  Currency,
} from "../types";
import {
  SAVINGS_INTEREST_RATE,
  CHECKING_OVERDRAFT_LIMIT,
  BUSINESS_OVERDRAFT_LIMIT,
  MIN_OPENING_BALANCE_SAVINGS,
  MIN_OPENING_BALANCE_CHECKING,
  MIN_OPENING_BALANCE_BUSINESS,
} from "../config/constants";

// ─── createAccount ────────────────────────────────────────────────────────────
export function createAccount(
  customerId: string,
  ownerName: string,
  accountType: AccountType,
  currency: Currency,
  initialDeposit: number
): BankResponse<Account> {
  const customer = db.findCustomerById(customerId);
  if (!customer) return fail("Customer not found.", "NOT_FOUND");

  // Validate minimum opening balance
  const minimums: Record<AccountType, number> = {
    savings: MIN_OPENING_BALANCE_SAVINGS,
    checking: MIN_OPENING_BALANCE_CHECKING,
    business: MIN_OPENING_BALANCE_BUSINESS,
  };
  const min = minimums[accountType];
  if (initialDeposit < min) {
    return fail(
      `Minimum opening balance for ${accountType} is ${formatCurrency(min, currency)}.`,
      "INSUFFICIENT_DEPOSIT"
    );
  }

  const now = new Date();
  const id = generateId();
  const accountNumber = generateAccountNumber(accountType);

  const account: Account = {
    id,
    accountNumber,
    customerId,
    ownerName,
    accountType,
    balance: Math.round(initialDeposit * 100) / 100,
    currency,
    status: "active",
    interestRate: accountType === "savings" ? SAVINGS_INTEREST_RATE : undefined,
    overdraftLimit:
      accountType === "checking"
        ? CHECKING_OVERDRAFT_LIMIT
        : accountType === "business"
        ? BUSINESS_OVERDRAFT_LIMIT
        : undefined,
    createdAt: now,
    updatedAt: now,
  };

  db.addAccount(account);
  customer.accountIds.push(id);
  customer.updatedAt = now;

  return ok(account, "Account created successfully.");
}

// ─── updateAccountStatus ──────────────────────────────────────────────────────
export function updateAccountStatus(
  accountNumber: string,
  newStatus: AccountStatus
): BankResponse<Account> {
  const account = db.findAccountByNumber(accountNumber);
  if (!account) return fail("Account not found.", "NOT_FOUND");

  if (account.status === "closed") {
    return fail("Cannot update a closed account.", "ACCOUNT_CLOSED");
  }
  if (newStatus === "closed" && account.balance !== 0) {
    return fail(
      "Account must have zero balance before closing.",
      "NON_ZERO_BALANCE"
    );
  }

  account.status = newStatus;
  account.updatedAt = new Date();
  return ok(account, `Account status updated to "${newStatus}".`);
}

// ─── applyInterest ────────────────────────────────────────────────────────────
export function applyInterest(accountNumber: string): BankResponse<Account> {
  const account = db.findAccountByNumber(accountNumber);
  if (!account) return fail("Account not found.", "NOT_FOUND");
  if (account.accountType !== "savings") {
    return fail("Interest only applies to savings accounts.", "NOT_SAVINGS");
  }
  if (account.status !== "active") {
    return fail("Account must be active to apply interest.", "ACCOUNT_INACTIVE");
  }

  const annualRate = account.interestRate ?? SAVINGS_INTEREST_RATE;
  const monthlyInterest = Math.round((account.balance * (annualRate / 12)) * 100) / 100;

  account.balance = Math.round((account.balance + monthlyInterest) * 100) / 100;
  account.updatedAt = new Date();

  return ok(account, `Monthly interest of ${formatCurrency(monthlyInterest, account.currency)} applied.`);
}

// ─── Lookup functions ─────────────────────────────────────────────────────────
export function getAccountByNumber(accountNumber: string): BankResponse<Account> {
  const account = db.findAccountByNumber(accountNumber);
  if (!account) return fail("Account not found.", "NOT_FOUND");
  return ok(account, "Account found.");
}

export function getCustomerAccounts(customerId: string): BankResponse<Account[]> {
  const accounts = db.findAccountsByCustomerId(customerId);
  return ok(accounts, `${accounts.length} account(s) found.`);
}

export function getAccountSummary(
  accountNumber: string
): BankResponse<{ account: Account; transactionCount: number }> {
  const account = db.findAccountByNumber(accountNumber);
  if (!account) return fail("Account not found.", "NOT_FOUND");
  const transactionCount = db.findTransactionsByAccount(accountNumber).length;
  return ok({ account, transactionCount }, "Account summary retrieved.");
}

export function getAllAccounts(status?: AccountStatus): BankResponse<Account[]> {
  let accounts = db.getAccounts();
  if (status) accounts = accounts.filter((a) => a.status === status);
  return ok(accounts, `${accounts.length} account(s) found.`);
}
