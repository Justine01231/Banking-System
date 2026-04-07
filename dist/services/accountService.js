"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAccount = createAccount;
exports.updateAccountStatus = updateAccountStatus;
exports.applyInterest = applyInterest;
exports.getAccountByNumber = getAccountByNumber;
exports.getCustomerAccounts = getCustomerAccounts;
exports.getAccountSummary = getAccountSummary;
exports.getAllAccounts = getAllAccounts;
const database_1 = __importDefault(require("../data/database"));
const helpers_1 = require("../utils/helpers");
const constants_1 = require("../config/constants");
// ─── createAccount ────────────────────────────────────────────────────────────
function createAccount(customerId, ownerName, accountType, currency, initialDeposit) {
    const customer = database_1.default.findCustomerById(customerId);
    if (!customer)
        return (0, helpers_1.fail)("Customer not found.", "NOT_FOUND");
    // Validate minimum opening balance
    const minimums = {
        savings: constants_1.MIN_OPENING_BALANCE_SAVINGS,
        checking: constants_1.MIN_OPENING_BALANCE_CHECKING,
        business: constants_1.MIN_OPENING_BALANCE_BUSINESS,
    };
    const min = minimums[accountType];
    if (initialDeposit < min) {
        return (0, helpers_1.fail)(`Minimum opening balance for ${accountType} is ${(0, helpers_1.formatCurrency)(min, currency)}.`, "INSUFFICIENT_DEPOSIT");
    }
    const now = new Date();
    const id = (0, helpers_1.generateId)();
    const accountNumber = (0, helpers_1.generateAccountNumber)(accountType);
    const account = {
        id,
        accountNumber,
        customerId,
        ownerName,
        accountType,
        balance: Math.round(initialDeposit * 100) / 100,
        currency,
        status: "active",
        interestRate: accountType === "savings" ? constants_1.SAVINGS_INTEREST_RATE : undefined,
        overdraftLimit: accountType === "checking"
            ? constants_1.CHECKING_OVERDRAFT_LIMIT
            : accountType === "business"
                ? constants_1.BUSINESS_OVERDRAFT_LIMIT
                : undefined,
        createdAt: now,
        updatedAt: now,
    };
    database_1.default.addAccount(account);
    customer.accountIds.push(id);
    customer.updatedAt = now;
    return (0, helpers_1.ok)(account, "Account created successfully.");
}
// ─── updateAccountStatus ──────────────────────────────────────────────────────
function updateAccountStatus(accountNumber, newStatus) {
    const account = database_1.default.findAccountByNumber(accountNumber);
    if (!account)
        return (0, helpers_1.fail)("Account not found.", "NOT_FOUND");
    if (account.status === "closed") {
        return (0, helpers_1.fail)("Cannot update a closed account.", "ACCOUNT_CLOSED");
    }
    if (newStatus === "closed" && account.balance !== 0) {
        return (0, helpers_1.fail)("Account must have zero balance before closing.", "NON_ZERO_BALANCE");
    }
    account.status = newStatus;
    account.updatedAt = new Date();
    return (0, helpers_1.ok)(account, `Account status updated to "${newStatus}".`);
}
// ─── applyInterest ────────────────────────────────────────────────────────────
function applyInterest(accountNumber) {
    const account = database_1.default.findAccountByNumber(accountNumber);
    if (!account)
        return (0, helpers_1.fail)("Account not found.", "NOT_FOUND");
    if (account.accountType !== "savings") {
        return (0, helpers_1.fail)("Interest only applies to savings accounts.", "NOT_SAVINGS");
    }
    if (account.status !== "active") {
        return (0, helpers_1.fail)("Account must be active to apply interest.", "ACCOUNT_INACTIVE");
    }
    const annualRate = account.interestRate ?? constants_1.SAVINGS_INTEREST_RATE;
    const monthlyInterest = Math.round((account.balance * (annualRate / 12)) * 100) / 100;
    account.balance = Math.round((account.balance + monthlyInterest) * 100) / 100;
    account.updatedAt = new Date();
    return (0, helpers_1.ok)(account, `Monthly interest of ${(0, helpers_1.formatCurrency)(monthlyInterest, account.currency)} applied.`);
}
// ─── Lookup functions ─────────────────────────────────────────────────────────
function getAccountByNumber(accountNumber) {
    const account = database_1.default.findAccountByNumber(accountNumber);
    if (!account)
        return (0, helpers_1.fail)("Account not found.", "NOT_FOUND");
    return (0, helpers_1.ok)(account, "Account found.");
}
function getCustomerAccounts(customerId) {
    const accounts = database_1.default.findAccountsByCustomerId(customerId);
    return (0, helpers_1.ok)(accounts, `${accounts.length} account(s) found.`);
}
function getAccountSummary(accountNumber) {
    const account = database_1.default.findAccountByNumber(accountNumber);
    if (!account)
        return (0, helpers_1.fail)("Account not found.", "NOT_FOUND");
    const transactionCount = database_1.default.findTransactionsByAccount(accountNumber).length;
    return (0, helpers_1.ok)({ account, transactionCount }, "Account summary retrieved.");
}
function getAllAccounts(status) {
    let accounts = database_1.default.getAccounts();
    if (status)
        accounts = accounts.filter((a) => a.status === status);
    return (0, helpers_1.ok)(accounts, `${accounts.length} account(s) found.`);
}
//# sourceMappingURL=accountService.js.map