// middleware/auth.ts

import { Context } from "../deps.ts";

export async function requireAdmin(ctx: Context, next: () => Promise<unknown>) {
  const userId = await ctx.state.session.get("userId");
  if (!userId) {
    ctx.response.status = 401;
    ctx.response.redirect("/login");
    return;
  }
  await next();
}