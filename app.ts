// app.ts
import { Application, Session, CookieStore, configure } from "./deps.ts";
import { router } from "./routes/routes.ts";
import { initDb } from "./db/db.ts";
import { seed } from "./db/seed.ts";

// Oak v12 uses `send()` (NOT ctx.send)
import { send } from "https://deno.land/x/oak@v12.5.0/mod.ts";

// Configure Eta
configure({ views: `${import.meta.dirname}/views` });

const app = new Application();

// Sessions
const store = new CookieStore("very-secret-key-change-in-production");
app.use(Session.initMiddleware(store));

// Static files from /public (css/js/images)
app.use(async (ctx, next) => {
  try {
    await send(ctx, ctx.request.url.pathname, {
      root: `${import.meta.dirname}/public`,
      index: "index.html",
    });
  } catch {
    await next();
  }
});

// DB init and seed (seed is async because bcrypt.hash is async)
initDb();
await seed();

// Routes
app.use(router.routes());
app.use(router.allowedMethods());

console.log("✅ Server running on http://localhost:8000");
await app.listen({ port: 8000 });
