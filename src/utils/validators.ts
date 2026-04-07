
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}


export function isValidPhone(phone: string): boolean {
  return /^(09|\+639)\d{9}$/.test(phone.trim());
}


export function isValidName(name: string): boolean {
  return name.trim().length >= 2 && /^[a-zA-Z\s\-']+$/.test(name.trim());
}


export function isValidAmount(input: string): boolean {
  const num = parseFloat(input);
  return !isNaN(num) && isFinite(num) && num > 0;
}


export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}


export function isValidZipCode(zip: string): boolean {
  return /^\d{4}$/.test(zip.trim());
}
