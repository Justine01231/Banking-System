import db from "../data/database";
import { generateId, generateReference, ok, fail } from "../utils/helpers";
import { Transaction, BankResponse } from "../types";
import { MIN_TRANSACTION_AMOUNT } from "../config/constants";

// ─── deposit ──────────────────────────────────────────────────────────────────
export function deposit(
  accountNumber: string,
  amount: number,
  description?: string
): BankResponse<Transaction> {
  if (amount < MIN_TRANSACTION_AMOUNT) {
    return fail(
      `Minimum transaction amount is ${MIN_TRANSACTION_AMOUNT}.`,
      "BELOW_MINIMUM"
    );
  }

  const account = db.findAccountByNumber(accountNumber);
  if (!account) return fail("Account not found.", "NOT_FOUND");
  if (account.status !== "active") {
    return fail("Account is not active.", "ACCOUNT_INACTIVE");
  }

  account.balance = Math.round((account.balance + amount) * 100) / 100;
  account.updatedAt = new Date();

  const tx: Transaction = {
    id: generateId(),
    type: "deposit",
    amount,
    currency: account.currency,
    toAccountNumber: accountNumber,
    description,
    status: "completed",
    timestamp: new Date(),
    balanceAfter: account.balance,
    reference: generateReference(),
  };

  db.addTransaction(tx);
  return ok(tx, "Deposit successful.");
}

// ─── withdraw ─────────────────────────────────────────────────────────────────
export function withdraw(
  accountNumber: string,
  amount: number,
  description?: string
): BankResponse<Transaction> {
  if (amount < MIN_TRANSACTION_AMOUNT) {
    return fail(
      `Minimum transaction amount is ${MIN_TRANSACTION_AMOUNT}.`,
      "BELOW_MINIMUM"
    );
  }

  const account = db.findAccountByNumber(accountNumber);
  if (!account) return fail("Account not found.", "NOT_FOUND");
  if (account.status !== "active") {
    return fail("Account is not active.", "ACCOUNT_INACTIVE");
  }

  const overdraft = account.overdraftLimit ?? 0;
  const maxWithdrawable = account.balance + overdraft;

  if (amount > maxWithdrawable) {
    return fail("Insufficient funds.", "INSUFFICIENT_FUNDS");
  }

  account.balance = Math.round((account.balance - amount) * 100) / 100;
  account.updatedAt = new Date();

  const tx: Transaction = {
    id: generateId(),
    type: "withdrawal",
    amount,
    currency: account.currency,
    fromAccountNumber: accountNumber,
    description,
    status: "completed",
    timestamp: new Date(),
    balanceAfter: account.balance,
    reference: generateReference(),
  };

  db.addTransaction(tx);
  return ok(tx, "Withdrawal successful.");
}

// ─── transfer ─────────────────────────────────────────────────────────────────
export function transfer(
  fromAccountNumber: string,
  toAccountNumber: string,
  amount: number,
  description?: string
): BankResponse<Transaction> {
  if (fromAccountNumber === toAccountNumber) {
    return fail("Cannot transfer to the same account.", "SAME_ACCOUNT");
  }
  if (amount < MIN_TRANSACTION_AMOUNT) {
    return fail(
      `Minimum transaction amount is ${MIN_TRANSACTION_AMOUNT}.`,
      "BELOW_MINIMUM"
    );
  }

  const sender = db.findAccountByNumber(fromAccountNumber);
  if (!sender) return fail("Sender account not found.", "NOT_FOUND");
  if (sender.status !== "active") {
    return fail("Sender account is not active.", "ACCOUNT_INACTIVE");
  }

  const receiver = db.findAccountByNumber(toAccountNumber);
  if (!receiver) return fail("Recipient account not found.", "NOT_FOUND");
  if (receiver.status !== "active") {
    return fail("Recipient account is not active.", "ACCOUNT_INACTIVE");
  }

  const overdraft = sender.overdraftLimit ?? 0;
  if (amount > sender.balance + overdraft) {
    return fail("Insufficient funds.", "INSUFFICIENT_FUNDS");
  }

  sender.balance = Math.round((sender.balance - amount) * 100) / 100;
  sender.updatedAt = new Date();
  receiver.balance = Math.round((receiver.balance + amount) * 100) / 100;
  receiver.updatedAt = new Date();

  const tx: Transaction = {
    id: generateId(),
    type: "transfer",
    amount,
    currency: sender.currency,
    fromAccountNumber,
    toAccountNumber,
    description,
    status: "completed",
    timestamp: new Date(),
    balanceAfter: sender.balance,
    reference: generateReference(),
  };

  db.addTransaction(tx);
  return ok(tx, "Transfer successful.");
}

// ─── getTransactionHistory ────────────────────────────────────────────────────
export function getTransactionHistory(
  accountNumber: string,
  limit?: number
): BankResponse<Transaction[]> {
  const all = db.findTransactionsByAccount(accountNumber);
  const result = limit ? all.slice(0, limit) : all;
  return ok(result, `${result.length} transaction(s) found.`);
}

// ─── getAllTransactions ───────────────────────────────────────────────────────
export function getAllTransactions(): BankResponse<Transaction[]> {
  const all = db.getTransactions();
  return ok(all, `${all.length} transaction(s) total.`);
}
