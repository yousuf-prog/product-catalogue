// routes/routes.ts
import { Router, renderFile } from "../deps.ts";
import { ProductController } from "../controllers/ProductController.ts";
import { AuthController } from "../controllers/AuthController.ts";
import { requireAdmin } from "../middleware/auth.ts";
import { ProductModel } from "../models/ProductModel.ts";
import { CategoryModel } from "../models/CategoryModel.ts";

export const router = new Router();

// ========== PUBLIC ROUTES ==========

// Home page – displays latest 6 products
router.get("/", async (ctx) => {
  try {
    console.log("📂 Attempting to render index.eta");
    const products = ProductModel.getAll().slice(0, 6);
    console.log(`📦 Found ${products.length} products`);

    ctx.response.body = await renderFile("index.eta", { products });
    console.log("✅ Template rendered successfully");
  } catch (error) {
    console.error("❌ Home route error:", error);
    ctx.response.status = 500;
    const errorMessage = error instanceof Error ? error.message : String(error);
    ctx.response.body = `Error loading home page: ${errorMessage}`;
  }
});

// Product listing (with optional category filter)
router.get("/products", ProductController.list);

// Product detail page
router.get("/products/:id", ProductController.detail);

// Login page
router.get("/login", AuthController.showLogin);
router.post("/login", AuthController.login);

// Logout
router.post("/logout", AuthController.logout);

// ========== API ROUTES (JSON for your frontend page) ==========

// Get all categories
router.get("/api/categories", (ctx) => {
  ctx.response.type = "json";
  ctx.response.body = CategoryModel.getAll();
});

// Get all products
router.get("/api/products", (ctx) => {
  ctx.response.type = "json";
  ctx.response.body = ProductModel.getAll();
});

// Create a product
router.post("/api/products", async (ctx) => {
  const body = ctx.request.body({ type: "json" });
  const data = await body.value;

  const name = String(data?.name ?? "").trim();
  const price = Number(data?.price);

  const description = String(data?.description ?? "").trim();
  const image_url = data?.image_url ? String(data.image_url).trim() : null;

  // If category_id not provided, default to first category in DB
  let category_id = Number(data?.category_id);
  if (!category_id || Number.isNaN(category_id)) {
    const cats = CategoryModel.getAll();
    if (cats.length === 0) {
      ctx.response.status = 500;
      ctx.response.type = "json";
      ctx.response.body = { error: "No categories found in DB" };
      return;
    }
    category_id = cats[0].id;
  }

  if (!name || Number.isNaN(price)) {
    ctx.response.status = 400;
    ctx.response.type = "json";
    ctx.response.body = { error: "Invalid name or price" };
    return;
  }

  const newId = ProductModel.create({
    name,
    description,
    price,
    category_id,
    image_url,
  });

  const created = ProductModel.getById(newId);

  ctx.response.status = 201;
  ctx.response.type = "json";
  ctx.response.body = created ?? { id: newId };
});

// ========== ADMIN ROUTES (protected) ==========

// Admin dashboard
router.get("/admin", requireAdmin, ProductController.dashboard);

// Admin product management
router.get("/admin/products", requireAdmin, ProductController.adminList);
router.get("/admin/products/new", requireAdmin, ProductController.newForm);
router.post("/admin/products", requireAdmin, ProductController.create);
router.get("/admin/products/:id/edit", requireAdmin, ProductController.editForm);
router.post("/admin/products/:id/update", requireAdmin, ProductController.update);
router.post("/admin/products/:id/delete", requireAdmin, ProductController.delete);

// Optional test route (remove after debugging)
router.get("/test", (ctx) => {
  ctx.response.body = "✅ Test route working!";
});