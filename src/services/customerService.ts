import db from "../data/database";
import { ok, fail } from "../utils/helpers";
import { Customer, BankResponse, Address } from "../types";

// ─── getCustomerProfile ───────────────────────────────────────────────────────
export function getCustomerProfile(customerId: string): BankResponse<Customer> {
  const customer = db.findCustomerById(customerId);
  if (!customer) return fail("Customer not found.", "NOT_FOUND");
  return ok(customer, "Profile retrieved.");
}

// ─── updateCustomerProfile ────────────────────────────────────────────────────
export function updateCustomerProfile(
  customerId: string,
  updates: { phone?: string; address?: Address }
): BankResponse<Customer> {
  const customer = db.findCustomerById(customerId);
  if (!customer) return fail("Customer not found.", "NOT_FOUND");

  if (updates.phone !== undefined) customer.phone = updates.phone;
  if (updates.address !== undefined) customer.address = updates.address;
  customer.updatedAt = new Date();

  return ok(customer, "Profile updated successfully.");
}

// ─── getAllCustomers ───────────────────────────────────────────────────────────
export function getAllCustomers(): BankResponse<Customer[]> {
  const customers = db.getCustomers().filter((c) => c.role === "customer");
  return ok(customers, `${customers.length} customer(s) found.`);
}

// ─── searchCustomers ───────────────────────────────────────────────────────────
export function searchCustomers(query: string): BankResponse<Customer[]> {
  const q = query.toLowerCase();
  const results = db
    .getCustomers()
    .filter(
      (c) =>
        c.role === "customer" &&
        (c.firstName.toLowerCase().includes(q) ||
          c.lastName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q))
    );
  return ok(results, `${results.length} result(s) found.`);
}
