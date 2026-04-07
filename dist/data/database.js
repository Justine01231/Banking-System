"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class Database {
    constructor() {
        this.customers = [];
        this.credentials = [];
        this.accounts = [];
        this.transactions = [];
        this.sessions = [];
    }
    getCustomers() {
        return this.customers;
    }
    addCustomer(customer) {
        this.customers.push(customer);
    }
    findCustomerById(id) {
        return this.customers.find((c) => c.id === id);
    }
    findCustomerByEmail(email) {
        return this.customers.find((c) => c.email.toLowerCase() === email.toLowerCase());
    }
    getCredentials() {
        return this.credentials;
    }
    addCredentials(cred) {
        this.credentials.push(cred);
    }
    findCredentialsByEmail(email) {
        return this.credentials.find((c) => c.email.toLowerCase() === email.toLowerCase());
    }
    getAccounts() {
        return this.accounts;
    }
    addAccount(account) {
        this.accounts.push(account);
    }
    findAccountById(id) {
        return this.accounts.find((a) => a.id === id);
    }
    findAccountByNumber(accountNumber) {
        return this.accounts.find((a) => a.accountNumber === accountNumber);
    }
    findAccountsByCustomerId(customerId) {
        return this.accounts.filter((a) => a.customerId === customerId);
    }
    getTransactions() {
        return [...this.transactions].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }
    addTransaction(transaction) {
        this.transactions.push(transaction);
    }
    findTransactionsByAccount(accountNumber) {
        return this.transactions
            .filter((t) => t.fromAccountNumber === accountNumber ||
            t.toAccountNumber === accountNumber)
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }
    getSessions() {
        return this.sessions;
    }
    addSession(session) {
        this.sessions.push(session);
    }
    findSessionByToken(token) {
        return this.sessions.find((s) => s.token === token);
    }
    removeSession(token) {
        this.sessions = this.sessions.filter((s) => s.token !== token);
    }
}
const db = new Database();
exports.default = db;
//# sourceMappingURL=database.js.map