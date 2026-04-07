import { Customer, BankResponse, Address } from "../types";
export declare function getCustomerProfile(customerId: string): BankResponse<Customer>;
export declare function updateCustomerProfile(customerId: string, updates: {
    phone?: string;
    address?: Address;
}): BankResponse<Customer>;
export declare function getAllCustomers(): BankResponse<Customer[]>;
export declare function searchCustomers(query: string): BankResponse<Customer[]>;
