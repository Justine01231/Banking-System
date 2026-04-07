"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCustomerProfile = getCustomerProfile;
exports.updateCustomerProfile = updateCustomerProfile;
exports.getAllCustomers = getAllCustomers;
exports.searchCustomers = searchCustomers;
const database_1 = __importDefault(require("../data/database"));
const helpers_1 = require("../utils/helpers");
// ─── getCustomerProfile ───────────────────────────────────────────────────────
function getCustomerProfile(customerId) {
    const customer = database_1.default.findCustomerById(customerId);
    if (!customer)
        return (0, helpers_1.fail)("Customer not found.", "NOT_FOUND");
    return (0, helpers_1.ok)(customer, "Profile retrieved.");
}
// ─── updateCustomerProfile ────────────────────────────────────────────────────
function updateCustomerProfile(customerId, updates) {
    const customer = database_1.default.findCustomerById(customerId);
    if (!customer)
        return (0, helpers_1.fail)("Customer not found.", "NOT_FOUND");
    if (updates.phone !== undefined)
        customer.phone = updates.phone;
    if (updates.address !== undefined)
        customer.address = updates.address;
    customer.updatedAt = new Date();
    return (0, helpers_1.ok)(customer, "Profile updated successfully.");
}
// ─── getAllCustomers ───────────────────────────────────────────────────────────
function getAllCustomers() {
    const customers = database_1.default.getCustomers().filter((c) => c.role === "customer");
    return (0, helpers_1.ok)(customers, `${customers.length} customer(s) found.`);
}
// ─── searchCustomers ───────────────────────────────────────────────────────────
function searchCustomers(query) {
    const q = query.toLowerCase();
    const results = database_1.default
        .getCustomers()
        .filter((c) => c.role === "customer" &&
        (c.firstName.toLowerCase().includes(q) ||
            c.lastName.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q)));
    return (0, helpers_1.ok)(results, `${results.length} result(s) found.`);
}
//# sourceMappingURL=customerService.js.map