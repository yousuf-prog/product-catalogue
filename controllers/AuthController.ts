// controllers/AuthController.ts

import { Context } from "../deps.ts";
import * as bcrypt from "https://deno.land/x/bcrypt@v0.4.1/mod.ts";
import { UserModel } from "../models/UserModel.ts";
import { renderFile } from "../deps.ts";

export const AuthController = {
  async showLogin(ctx: Context) {
    ctx.response.body = await renderFile("auth/login.eta", { error: null });
  },

  async login(ctx: Context) {
    const body = await ctx.request.body({ type: "form" }).value;
    const username = body.get("username") ?? "";
    const password = body.get("password") ?? "";

    const user = UserModel.findByUsername(username);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      ctx.response.body = await renderFile("auth/login.eta", { error: "Invalid username or password" });
      return;
    }

    await ctx.state.session.set("userId", user.id);
    ctx.response.redirect("/admin");
  },

  async logout(ctx: Context) {
    await ctx.state.session.deleteSession();
    ctx.response.redirect("/");
  },
};
