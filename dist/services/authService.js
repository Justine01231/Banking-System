"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.logout = logout;
exports.validateSession = validateSession;
exports.changePassword = changePassword;
const database_1 = __importDefault(require("../data/database"));
const crypto_1 = require("../utils/crypto");
const helpers_1 = require("../utils/helpers");
const constants_1 = require("../config/constants");
// ─── register ─────────────────────────────────────────────────────────────────
function register(firstName, lastName, email, phone, password, address, role = "customer") {
    if (database_1.default.findCustomerByEmail(email)) {
        return (0, helpers_1.fail)("Email already registered.", "EMAIL_EXISTS");
    }
    const now = new Date();
    const id = (0, helpers_1.generateId)();
    const customer = {
        id,
        firstName,
        lastName,
        email,
        phone,
        address,
        accountIds: [],
        role,
        createdAt: now,
        updatedAt: now,
    };
    const cred = {
        id: (0, helpers_1.generateId)(),
        customerId: id,
        email,
        passwordHash: (0, crypto_1.hashPassword)(password),
        role,
        createdAt: now,
    };
    database_1.default.addCustomer(customer);
    database_1.default.addCredentials(cred);
    return (0, helpers_1.ok)(customer, "Registration successful.");
}
// ─── login ────────────────────────────────────────────────────────────────────
function login(email, password) {
    const cred = database_1.default.findCredentialsByEmail(email);
    if (!cred || !(0, crypto_1.verifyPassword)(password, cred.passwordHash)) {
        return (0, helpers_1.fail)("Invalid email or password.", "INVALID_CREDENTIALS");
    }
    const customer = database_1.default.findCustomerById(cred.customerId);
    if (!customer) {
        return (0, helpers_1.fail)("Customer account not found.", "NOT_FOUND");
    }
    const now = new Date();
    const expiresAt = new Date(now.getTime() + constants_1.SESSION_DURATION_HOURS * 60 * 60 * 1000);
    const session = {
        token: (0, helpers_1.generateToken)(),
        customerId: customer.id,
        email: customer.email,
        role: customer.role,
        createdAt: now,
        expiresAt,
    };
    database_1.default.addSession(session);
    return (0, helpers_1.ok)({ session, customer }, "Login successful.");
}
// ─── logout ───────────────────────────────────────────────────────────────────
function logout(token) {
    database_1.default.removeSession(token);
    return (0, helpers_1.ok)(null, "Logged out successfully.");
}
// ─── validateSession ──────────────────────────────────────────────────────────
function validateSession(token) {
    const session = database_1.default.findSessionByToken(token);
    if (!session) {
        return (0, helpers_1.fail)("Session not found.", "SESSION_NOT_FOUND");
    }
    if (new Date() > session.expiresAt) {
        database_1.default.removeSession(token);
        return (0, helpers_1.fail)("Session expired. Please log in again.", "SESSION_EXPIRED");
    }
    return (0, helpers_1.ok)(session, "Session valid.");
}
// ─── changePassword ───────────────────────────────────────────────────────────
function changePassword(email, oldPassword, newPassword) {
    const cred = database_1.default.findCredentialsByEmail(email);
    if (!cred || !(0, crypto_1.verifyPassword)(oldPassword, cred.passwordHash)) {
        return (0, helpers_1.fail)("Current password is incorrect.", "INVALID_PASSWORD");
    }
    // Mutate passwordHash in-place (same object reference in db array)
    cred.passwordHash = (0, crypto_1.hashPassword)(newPassword);
    return (0, helpers_1.ok)(null, "Password changed successfully.");
}
//# sourceMappingURL=authService.js.map