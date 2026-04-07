import { Transaction, BankResponse } from "../types";
export declare function deposit(accountNumber: string, amount: number, description?: string): BankResponse<Transaction>;
export declare function withdraw(accountNumber: string, amount: number, description?: string): BankResponse<Transaction>;
export declare function transfer(fromAccountNumber: string, toAccountNumber: string, amount: number, description?: string): BankResponse<Transaction>;
export declare function getTransactionHistory(accountNumber: string, limit?: number): BankResponse<Transaction[]>;
export declare function getAllTransactions(): BankResponse<Transaction[]>;
