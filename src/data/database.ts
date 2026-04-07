import {
  Customer,
  AuthCredentials,
  Account,
  Transaction,
  Session,
} from "../types";

class Database {
  private customers: Customer[] = [];
  private credentials: AuthCredentials[] = [];
  private accounts: Account[] = [];
  private transactions: Transaction[] = [];
  private sessions: Session[] = [];


  getCustomers(): Customer[] {
    return this.customers;
  }

  addCustomer(customer: Customer): void {
    this.customers.push(customer);
  }

  findCustomerById(id: string): Customer | undefined {
    return this.customers.find((c) => c.id === id);
  }

  findCustomerByEmail(email: string): Customer | undefined {
    return this.customers.find(
      (c) => c.email.toLowerCase() === email.toLowerCase()
    );
  }


  getCredentials(): AuthCredentials[] {
    return this.credentials;
  }

  addCredentials(cred: AuthCredentials): void {
    this.credentials.push(cred);
  }

  findCredentialsByEmail(email: string): AuthCredentials | undefined {
    return this.credentials.find(
      (c) => c.email.toLowerCase() === email.toLowerCase()
    );
  }

  
  getAccounts(): Account[] {
    return this.accounts;
  }

  addAccount(account: Account): void {
    this.accounts.push(account);
  }

  findAccountById(id: string): Account | undefined {
    return this.accounts.find((a) => a.id === id);
  }

  findAccountByNumber(accountNumber: string): Account | undefined {
    return this.accounts.find((a) => a.accountNumber === accountNumber);
  }

  findAccountsByCustomerId(customerId: string): Account[] {
    return this.accounts.filter((a) => a.customerId === customerId);
  }

  
  getTransactions(): Transaction[] {
    return [...this.transactions].sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    );
  }

  addTransaction(transaction: Transaction): void {
    this.transactions.push(transaction);
  }

  findTransactionsByAccount(accountNumber: string): Transaction[] {
    return this.transactions
      .filter(
        (t) =>
          t.fromAccountNumber === accountNumber ||
          t.toAccountNumber === accountNumber
      )
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  
  getSessions(): Session[] {
    return this.sessions;
  }

  addSession(session: Session): void {
    this.sessions.push(session);
  }

  findSessionByToken(token: string): Session | undefined {
    return this.sessions.find((s) => s.token === token);
  }

  removeSession(token: string): void {
    this.sessions = this.sessions.filter((s) => s.token !== token);
  }
}


const db = new Database();
export default db;
