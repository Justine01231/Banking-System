"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.info = info;
exports.success = success;
exports.error = error;
exports.warn = warn;
exports.header = header;
exports.menuOption = menuOption;
exports.table = table;
exports.banner = banner;
const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const BLUE = "\x1b[34m";
const CYAN = "\x1b[36m";
function info(msg) {
    console.log(`${CYAN}[INFO]${RESET} ${msg}`);
}
function success(msg) {
    console.log(`${GREEN}[SUCCESS]${RESET} ${msg}`);
}
function error(msg) {
    console.log(`${RED}[ERROR]${RESET} ${msg}`);
}
function warn(msg) {
    console.log(`${YELLOW}[WARNING]${RESET} ${msg}`);
}
function header(title) {
    const line = "═".repeat(title.length + 4);
    console.log(`\n${BLUE}${BOLD}╔${line}╗`);
    console.log(`║  ${title}  ║`);
    console.log(`╚${line}╝${RESET}\n`);
}
function menuOption(key, label) {
    console.log(`  ${YELLOW}[${key}]${RESET} ${label}`);
}
function table(label, value) {
    const paddedLabel = label.padEnd(24);
    console.log(`  ${DIM}${paddedLabel}${RESET}${BOLD}${value}${RESET}`);
}
function banner() {
    console.log(`${BLUE}${BOLD}`);
    console.log("  ╔══════════════════════════════════════════╗");
    console.log("  ║                                          ║");
    console.log("  ║    🏦  METRO DIGITAL BANK  🏦            ║");
    console.log("  ║       Console Banking System             ║");
    console.log("  ║                                          ║");
    console.log("  ╚══════════════════════════════════════════╝");
    console.log(`${RESET}`);
}
//# sourceMappingURL=logger.js.map