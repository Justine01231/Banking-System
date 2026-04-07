import { Customer, AuthCredentials, Account, Transaction, Session } from "../types";
declare class Database {
    private customers;
    private credentials;
    private accounts;
    private transactions;
    private sessions;
    getCustomers(): Customer[];
    addCustomer(customer: Customer): void;
    findCustomerById(id: string): Customer | undefined;
    findCustomerByEmail(email: string): Customer | undefined;
    getCredentials(): AuthCredentials[];
    addCredentials(cred: AuthCredentials): void;
    findCredentialsByEmail(email: string): AuthCredentials | undefined;
    getAccounts(): Account[];
    addAccount(account: Account): void;
    findAccountById(id: string): Account | undefined;
    findAccountByNumber(accountNumber: string): Account | undefined;
    findAccountsByCustomerId(customerId: string): Account[];
    getTransactions(): Transaction[];
    addTransaction(transaction: Transaction): void;
    findTransactionsByAccount(accountNumber: string): Transaction[];
    getSessions(): Session[];
    addSession(session: Session): void;
    findSessionByToken(token: string): Session | undefined;
    removeSession(token: string): void;
}
declare const db: Database;
export default db;
