import { query } from "./_generated/server";
import { v } from "convex/values";

export const summary = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const accounts = await ctx.db
      .query("accounts")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const transactions = await ctx.db
      .query("transactions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const income = transactions
      .filter((item) => item.type === "income")
      .reduce((total, item) => total + item.amount, 0);

    const expenses = transactions
      .filter((item) => item.type === "expense")
      .reduce((total, item) => total + item.amount, 0);

    return {
      balance: accounts.reduce((total, account) => total + account.balance, 0),
      income,
      expenses,
      savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : 0,
      accountCount: accounts.length,
      transactionCount: transactions.length,
    };
  },
});
