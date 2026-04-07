
const RESET  = "\x1b[0m";
const BOLD   = "\x1b[1m";
const DIM    = "\x1b[2m";
const RED    = "\x1b[31m";
const GREEN  = "\x1b[32m";
const YELLOW = "\x1b[33m";
const BLUE   = "\x1b[34m";
const CYAN   = "\x1b[36m";

export function info(msg: string): void {
  console.log(`${CYAN}[INFO]${RESET} ${msg}`);
}

export function success(msg: string): void {
  console.log(`${GREEN}[SUCCESS]${RESET} ${msg}`);
}

export function error(msg: string): void {
  console.log(`${RED}[ERROR]${RESET} ${msg}`);
}

export function warn(msg: string): void {
  console.log(`${YELLOW}[WARNING]${RESET} ${msg}`);
}

export function header(title: string): void {
  const line = "═".repeat(title.length + 4);
  console.log(`\n${BLUE}${BOLD}╔${line}╗`);
  console.log(`║  ${title}  ║`);
  console.log(`╚${line}╝${RESET}\n`);
}

export function menuOption(key: string, label: string): void {
  console.log(`  ${YELLOW}[${key}]${RESET} ${label}`);
}

export function table(label: string, value: string): void {
  const paddedLabel = label.padEnd(24);
  console.log(`  ${DIM}${paddedLabel}${RESET}${BOLD}${value}${RESET}`);
}

export function banner(): void {
  console.log(`${BLUE}${BOLD}`);
  console.log("  ╔══════════════════════════════════════════╗");
  console.log("  ║                                          ║");
  console.log("  ║    🏦  METRO DIGITAL BANK  🏦            ║");
  console.log("  ║       Console Banking System             ║");
  console.log("  ║                                          ║");
  console.log("  ╚══════════════════════════════════════════╝");
  console.log(`${RESET}`);
}
