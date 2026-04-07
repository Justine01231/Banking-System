import db from "../data/database";
import { hashPassword, verifyPassword } from "../utils/crypto";
import { generateId, generateToken, ok, fail } from "../utils/helpers";
import {
  Customer,
  AuthCredentials,
  Session,
  BankResponse,
  UserRole,
  Address,
} from "../types";
import { SESSION_DURATION_HOURS } from "../config/constants";

// ─── register ─────────────────────────────────────────────────────────────────
export function register(
  firstName: string,
  lastName: string,
  email: string,
  phone: string,
  password: string,
  address: Address,
  role: UserRole = "customer"
): BankResponse<Customer> {
  if (db.findCustomerByEmail(email)) {
    return fail("Email already registered.", "EMAIL_EXISTS");
  }

  const now = new Date();
  const id = generateId();

  const customer: Customer = {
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

  const cred: AuthCredentials = {
    id: generateId(),
    customerId: id,
    email,
    passwordHash: hashPassword(password),
    role,
    createdAt: now,
  };

  db.addCustomer(customer);
  db.addCredentials(cred);

  return ok(customer, "Registration successful.");
}

// ─── login ────────────────────────────────────────────────────────────────────
export function login(
  email: string,
  password: string
): BankResponse<{ session: Session; customer: Customer }> {
  const cred = db.findCredentialsByEmail(email);
  if (!cred || !verifyPassword(password, cred.passwordHash)) {
    return fail("Invalid email or password.", "INVALID_CREDENTIALS");
  }

  const customer = db.findCustomerById(cred.customerId);
  if (!customer) {
    return fail("Customer account not found.", "NOT_FOUND");
  }

  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + SESSION_DURATION_HOURS * 60 * 60 * 1000
  );

  const session: Session = {
    token: generateToken(),
    customerId: customer.id,
    email: customer.email,
    role: customer.role,
    createdAt: now,
    expiresAt,
  };

  db.addSession(session);
  return ok({ session, customer }, "Login successful.");
}

// ─── logout ───────────────────────────────────────────────────────────────────
export function logout(token: string): BankResponse<null> {
  db.removeSession(token);
  return ok(null, "Logged out successfully.");
}

// ─── validateSession ──────────────────────────────────────────────────────────
export function validateSession(
  token: string
): BankResponse<Session> {
  const session = db.findSessionByToken(token);
  if (!session) {
    return fail("Session not found.", "SESSION_NOT_FOUND");
  }
  if (new Date() > session.expiresAt) {
    db.removeSession(token);
    return fail("Session expired. Please log in again.", "SESSION_EXPIRED");
  }
  return ok(session, "Session valid.");
}

// ─── changePassword ───────────────────────────────────────────────────────────
export function changePassword(
  email: string,
  oldPassword: string,
  newPassword: string
): BankResponse<null> {
  const cred = db.findCredentialsByEmail(email);
  if (!cred || !verifyPassword(oldPassword, cred.passwordHash)) {
    return fail("Current password is incorrect.", "INVALID_PASSWORD");
  }
  // Mutate passwordHash in-place (same object reference in db array)
  (cred as { passwordHash: string }).passwordHash = hashPassword(newPassword);
  return ok(null, "Password changed successfully.");
}
