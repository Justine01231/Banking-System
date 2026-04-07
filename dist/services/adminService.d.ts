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
export declare function getSystemStats(): BankResponse<SystemStats>;
