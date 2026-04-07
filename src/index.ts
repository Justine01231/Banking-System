import { BankApp } from "./app";

const app = new BankApp();
app.start().catch((err: unknown) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
