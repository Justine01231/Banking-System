// Union types
export type AccountType = "savings" | "checking" | "business";
export type TransactionType = "deposit" | "withdrawal" | "transfer" | "interest";
export type AccountStatus = "active" | "frozen" | "closed";
export type TransactionStatus = "pending" | "completed" | "failed";
export type Currency = "PHP" | "USD" | "EUR";
export type UserRole = "customer" | "admin";

// Address interface
export interface Address {
    street: string;
    city: string;
    province: string;
    zipCode: string;
}

export interface Customer {
    readonly id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: Address;
    accountIds: string[];
    role: UserRole;
    createdAt: Date;
    updatedAt: Date;
}

export interface AuthCredentials {
    readonly id: string;
    customerId: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    createdAt: Date;
}

export interface Session {
    readonly token: string;
    customerId: string;
    email: string;
    role: UserRole;
    createdAt: Date;
    expiresAt: Date;
}

export interface Account {
    readonly id: string;
    readonly accountNumber: string;
    customerId: string;
    ownerName: string;
    accountType: AccountType;
    balance: number;
    currency: Currency;
    status: AccountStatus;
    interestRate?: number;
    overdraftLimit?: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface Transaction {
    readonly id: string;
    type: TransactionType;
    amount: number;
    currency: Currency;
    fromAccountNumber?: string;
    toAccountNumber?: string;
    description?: string;
    status: TransactionStatus;
    timestamp: Date;
    balanceAfter: number;
    reference: string;
}

export interface BankResponse<T> {
    success: boolean;
    data?: T;
    message: string;
    timestamp: Date;
    errorCode?: string;
}