"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deposit = deposit;
exports.withdraw = withdraw;
exports.transfer = transfer;
exports.getTransactionHistory = getTransactionHistory;
exports.getAllTransactions = getAllTransactions;
const database_1 = __importDefault(require("../data/database"));
const helpers_1 = require("../utils/helpers");
const constants_1 = require("../config/constants");
// ─── deposit ──────────────────────────────────────────────────────────────────
function deposit(accountNumber, amount, description) {
    if (amount < constants_1.MIN_TRANSACTION_AMOUNT) {
        return (0, helpers_1.fail)(`Minimum transaction amount is ${constants_1.MIN_TRANSACTION_AMOUNT}.`, "BELOW_MINIMUM");
    }
    const account = database_1.default.findAccountByNumber(accountNumber);
    if (!account)
        return (0, helpers_1.fail)("Account not found.", "NOT_FOUND");
    if (account.status !== "active") {
        return (0, helpers_1.fail)("Account is not active.", "ACCOUNT_INACTIVE");
    }
    account.balance = Math.round((account.balance + amount) * 100) / 100;
    account.updatedAt = new Date();
    const tx = {
        id: (0, helpers_1.generateId)(),
        type: "deposit",
        amount,
        currency: account.currency,
        toAccountNumber: accountNumber,
        description,
        status: "completed",
        timestamp: new Date(),
        balanceAfter: account.balance,
        reference: (0, helpers_1.generateReference)(),
    };
    database_1.default.addTransaction(tx);
    return (0, helpers_1.ok)(tx, "Deposit successful.");
}
// ─── withdraw ─────────────────────────────────────────────────────────────────
function withdraw(accountNumber, amount, description) {
    if (amount < constants_1.MIN_TRANSACTION_AMOUNT) {
        return (0, helpers_1.fail)(`Minimum transaction amount is ${constants_1.MIN_TRANSACTION_AMOUNT}.`, "BELOW_MINIMUM");
    }
    const account = database_1.default.findAccountByNumber(accountNumber);
    if (!account)
        return (0, helpers_1.fail)("Account not found.", "NOT_FOUND");
    if (account.status !== "active") {
        return (0, helpers_1.fail)("Account is not active.", "ACCOUNT_INACTIVE");
    }
    const overdraft = account.overdraftLimit ?? 0;
    const maxWithdrawable = account.balance + overdraft;
    if (amount > maxWithdrawable) {
        return (0, helpers_1.fail)("Insufficient funds.", "INSUFFICIENT_FUNDS");
    }
    account.balance = Math.round((account.balance - amount) * 100) / 100;
    account.updatedAt = new Date();
    const tx = {
        id: (0, helpers_1.generateId)(),
        type: "withdrawal",
        amount,
        currency: account.currency,
        fromAccountNumber: accountNumber,
        description,
        status: "completed",
        timestamp: new Date(),
        balanceAfter: account.balance,
        reference: (0, helpers_1.generateReference)(),
    };
    database_1.default.addTransaction(tx);
    return (0, helpers_1.ok)(tx, "Withdrawal successful.");
}
// ─── transfer ─────────────────────────────────────────────────────────────────
function transfer(fromAccountNumber, toAccountNumber, amount, description) {
    if (fromAccountNumber === toAccountNumber) {
        return (0, helpers_1.fail)("Cannot transfer to the same account.", "SAME_ACCOUNT");
    }
    if (amount < constants_1.MIN_TRANSACTION_AMOUNT) {
        return (0, helpers_1.fail)(`Minimum transaction amount is ${constants_1.MIN_TRANSACTION_AMOUNT}.`, "BELOW_MINIMUM");
    }
    const sender = database_1.default.findAccountByNumber(fromAccountNumber);
    if (!sender)
        return (0, helpers_1.fail)("Sender account not found.", "NOT_FOUND");
    if (sender.status !== "active") {
        return (0, helpers_1.fail)("Sender account is not active.", "ACCOUNT_INACTIVE");
    }
    const receiver = database_1.default.findAccountByNumber(toAccountNumber);
    if (!receiver)
        return (0, helpers_1.fail)("Recipient account not found.", "NOT_FOUND");
    if (receiver.status !== "active") {
        return (0, helpers_1.fail)("Recipient account is not active.", "ACCOUNT_INACTIVE");
    }
    const overdraft = sender.overdraftLimit ?? 0;
    if (amount > sender.balance + overdraft) {
        return (0, helpers_1.fail)("Insufficient funds.", "INSUFFICIENT_FUNDS");
    }
    sender.balance = Math.round((sender.balance - amount) * 100) / 100;
    sender.updatedAt = new Date();
    receiver.balance = Math.round((receiver.balance + amount) * 100) / 100;
    receiver.updatedAt = new Date();
    const tx = {
        id: (0, helpers_1.generateId)(),
        type: "transfer",
        amount,
        currency: sender.currency,
        fromAccountNumber,
        toAccountNumber,
        description,
        status: "completed",
        timestamp: new Date(),
        balanceAfter: sender.balance,
        reference: (0, helpers_1.generateReference)(),
    };
    database_1.default.addTransaction(tx);
    return (0, helpers_1.ok)(tx, "Transfer successful.");
}
// ─── getTransactionHistory ────────────────────────────────────────────────────
function getTransactionHistory(accountNumber, limit) {
    const all = database_1.default.findTransactionsByAccount(accountNumber);
    const result = limit ? all.slice(0, limit) : all;
    return (0, helpers_1.ok)(result, `${result.length} transaction(s) found.`);
}
// ─── getAllTransactions ───────────────────────────────────────────────────────
function getAllTransactions() {
    const all = database_1.default.getTransactions();
    return (0, helpers_1.ok)(all, `${all.length} transaction(s) total.`);
}
//# sourceMappingURL=transactionService.js.map