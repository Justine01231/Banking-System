import { Customer, Session, BankResponse, UserRole, Address } from "../types";
export declare function register(firstName: string, lastName: string, email: string, phone: string, password: string, address: Address, role?: UserRole): BankResponse<Customer>;
export declare function login(email: string, password: string): BankResponse<{
    session: Session;
    customer: Customer;
}>;
export declare function logout(token: string): BankResponse<null>;
export declare function validateSession(token: string): BankResponse<Session>;
export declare function changePassword(email: string, oldPassword: string, newPassword: string): BankResponse<null>;
