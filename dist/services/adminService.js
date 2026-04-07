"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSystemStats = getSystemStats;
const database_1 = __importDefault(require("../data/database"));
const helpers_1 = require("../utils/helpers");
function getSystemStats() {
    const customers = database_1.default.getCustomers().filter((c) => c.role === "customer");
    const accounts = database_1.default.getAccounts();
    const transactions = database_1.default.getTransactions();
    const completed = transactions.filter((t) => t.status === "completed");
    const stats = {
        totalCustomers: customers.length,
        totalAccounts: accounts.length,
        activeAccounts: accounts.filter((a) => a.status === "active").length,
        frozenAccounts: accounts.filter((a) => a.status === "frozen").length,
        closedAccounts: accounts.filter((a) => a.status === "closed").length,
        totalTransactions: transactions.length,
        totalDeposits: completed
            .filter((t) => t.type === "deposit")
            .reduce((sum, t) => sum + t.amount, 0),
        totalWithdrawals: completed
            .filter((t) => t.type === "withdrawal")
            .reduce((sum, t) => sum + t.amount, 0),
        totalTransfers: completed
            .filter((t) => t.type === "transfer")
            .reduce((sum, t) => sum + t.amount, 0),
    };
    return (0, helpers_1.ok)(stats, "System statistics retrieved.");
}
//# sourceMappingURL=adminService.js.map