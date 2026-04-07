import { Account, AccountType, AccountStatus, BankResponse, Currency } from "../types";
export declare function createAccount(customerId: string, ownerName: string, accountType: AccountType, currency: Currency, initialDeposit: number): BankResponse<Account>;
export declare function updateAccountStatus(accountNumber: string, newStatus: AccountStatus): BankResponse<Account>;
export declare function applyInterest(accountNumber: string): BankResponse<Account>;
export declare function getAccountByNumber(accountNumber: string): BankResponse<Account>;
export declare function getCustomerAccounts(customerId: string): BankResponse<Account[]>;
export declare function getAccountSummary(accountNumber: string): BankResponse<{
    account: Account;
    transactionCount: number;
}>;
export declare function getAllAccounts(status?: AccountStatus): BankResponse<Account[]>;
