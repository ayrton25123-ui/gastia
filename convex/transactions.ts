import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listRecent = query({
  args: {
    userId: v.id("users"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;

    return await ctx.db
      .query("transactions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(limit);
  },
});

export const create = mutation({
  args: {
    userId: v.id("users"),
    accountId: v.id("accounts"),
    type: v.union(v.literal("income"), v.literal("expense"), v.literal("transfer")),
    category: v.string(),
    merchant: v.string(),
    amount: v.number(),
    date: v.string(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const account = await ctx.db.get(args.accountId);

    if (!account || account.userId !== args.userId) {
      throw new Error("Account not found for this user.");
    }

    const signedAmount =
      args.type === "expense" ? -Math.abs(args.amount) : Math.abs(args.amount);

    await ctx.db.patch(args.accountId, {
      balance: account.balance + signedAmount,
    });

    return await ctx.db.insert("transactions", {
      ...args,
      amount: Math.abs(args.amount),
      createdAt: Date.now(),
    });
  },
});
