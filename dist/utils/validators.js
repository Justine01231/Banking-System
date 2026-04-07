"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidEmail = isValidEmail;
exports.isValidPhone = isValidPhone;
exports.isValidName = isValidName;
exports.isValidAmount = isValidAmount;
exports.isValidPassword = isValidPassword;
exports.isValidZipCode = isValidZipCode;
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
function isValidPhone(phone) {
    return /^(09|\+639)\d{9}$/.test(phone.trim());
}
function isValidName(name) {
    return name.trim().length >= 2 && /^[a-zA-Z\s\-']+$/.test(name.trim());
}
function isValidAmount(input) {
    const num = parseFloat(input);
    return !isNaN(num) && isFinite(num) && num > 0;
}
function isValidPassword(password) {
    return password.length >= 6;
}
function isValidZipCode(zip) {
    return /^\d{4}$/.test(zip.trim());
}
//# sourceMappingURL=validators.js.map