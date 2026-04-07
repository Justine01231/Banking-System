import db from "../data/database";
import { ok } from "../utils/helpers";
import { BankResponse } from "../types";

export interface SystemStats {
  totalCustomers: number;
  totalAccounts: number;
  activeAccounts: number;
  frozenAccounts: number;
  closedAccounts: number;
  totalTransactions: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalTransfers: number;
}

export function getSystemStats(): BankResponse<SystemStats> {
  const customers = db.getCustomers().filter((c) => c.role === "customer");
  const accounts = db.getAccounts();
  const transactions = db.getTransactions();

  const completed = transactions.filter((t) => t.status === "completed");

  const stats: SystemStats = {
    totalCustomers: customers.length,
    totalAccounts: accounts.length,
    activeAccounts: accounts.filter((a) => a.status === "active").length,
    frozenAccounts: accounts.filter((a) => a.status === "frozen").length,
    closedAccounts: accounts.filter((a) => a.status === "closed").length,
    totalTransactions: transactions.length,
    totalDeposits: completed
      .filter((t) => t.type === "deposit")
      .reduce((sum, t) => sum + t.amount, 0),
    totalWithdrawals: completed
      .filter((t) => t.type === "withdrawal")
      .reduce((sum, t) => sum + t.amount, 0),
    totalTransfers: completed
      .filter((t) => t.type === "transfer")
      .reduce((sum, t) => sum + t.amount, 0),
  };

  return ok(stats, "System statistics retrieved.");
}
