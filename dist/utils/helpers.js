"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateId = generateId;
exports.generateAccountNumber = generateAccountNumber;
exports.generateReference = generateReference;
exports.generateToken = generateToken;
exports.formatCurrency = formatCurrency;
exports.formatDate = formatDate;
exports.ok = ok;
exports.fail = fail;
exports.maskAccountNumber = maskAccountNumber;
const crypto = __importStar(require("crypto"));
let counter = 0;
function generateId() {
    counter++;
    const rand = crypto.randomBytes(4).toString("hex");
    return `${Date.now()}${counter}${rand}`;
}
function generateAccountNumber(type) {
    const prefix = type === "savings" ? "SAV" : type === "checking" ? "CHK" : "BUS";
    const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
    return `${prefix}-${suffix}`;
}
function generateReference() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let ref = "";
    const bytes = crypto.randomBytes(10);
    for (const byte of bytes) {
        ref += chars[byte % chars.length];
    }
    return `TXN-${ref}`;
}
function generateToken() {
    return crypto.randomBytes(24).toString("hex"); // 24 bytes = 48 hex chars
}
function formatCurrency(amount, currency) {
    return `${currency} ${amount.toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}
function formatDate(date) {
    return date.toLocaleString("en-PH", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });
}
function ok(data, message) {
    return {
        success: true,
        data,
        message,
        timestamp: new Date(),
    };
}
function fail(message, errorCode) {
    return {
        success: false,
        message,
        timestamp: new Date(),
        errorCode,
    };
}
function maskAccountNumber(num) {
    const parts = num.split("-");
    if (parts.length !== 2)
        return num;
    const prefix = parts[0];
    const digits = parts[1] ?? "";
    const last2 = digits.slice(-2);
    return `${prefix}-****${last2}`;
}
//# sourceMappingURL=helpers.js.map