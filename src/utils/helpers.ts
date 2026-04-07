import * as crypto from "crypto";
import { AccountType, BankResponse, Currency } from "../types";


let counter = 0;

export function generateId(): string {
  counter++;
  const rand = crypto.randomBytes(4).toString("hex");
  return `${Date.now()}${counter}${rand}`;
}


export function generateAccountNumber(type: AccountType): string {
  const prefix = type === "savings" ? "SAV" : type === "checking" ? "CHK" : "BUS";
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${suffix}`;
}


export function generateReference(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let ref = "";
  const bytes = crypto.randomBytes(10);
  for (const byte of bytes) {
    ref += chars[byte % chars.length];
  }
  return `TXN-${ref}`;
}


export function generateToken(): string {
  return crypto.randomBytes(24).toString("hex"); // 24 bytes = 48 hex chars
}

export function formatCurrency(amount: number, currency: Currency): string {
  return `${currency} ${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}


export function formatDate(date: Date): string {
  return date.toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}


export function ok<T>(data: T, message: string): BankResponse<T> {
  return {
    success: true,
    data,
    message,
    timestamp: new Date(),
  };
}


export function fail<T>(message: string, errorCode?: string): BankResponse<T> {
  return {
    success: false,
    message,
    timestamp: new Date(),
    errorCode,
  };
}


export function maskAccountNumber(num: string): string {
  const parts = num.split("-");
  if (parts.length !== 2) return num;
  const prefix = parts[0];
  const digits = parts[1] ?? "";
  const last2 = digits.slice(-2);
  return `${prefix}-****${last2}`;
}
