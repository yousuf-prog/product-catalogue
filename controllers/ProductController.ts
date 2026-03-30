// controllers/ProductController.ts

import { Context, helpers } from "../deps.ts";
import { ProductModel } from "../models/ProductModel.ts";
import { CategoryModel } from "../models/CategoryModel.ts";
import { renderFile } from "../deps.ts";

export const ProductController = {
  // Public: show all products (with optional category filter)
  async list(ctx: Context) {
    const url = ctx.request.url;
    const categoryId = url.searchParams.get("category");
    let products = ProductModel.getAll();
    if (categoryId) {
      products = products.filter(p => p.category_id === Number(categoryId));
    }
    const categories = CategoryModel.getAll();
    ctx.response.body = await renderFile("products/list.eta", {
      products,
      categories,
      selectedCategory: categoryId ? Number(categoryId) : null,
    });
  },

  // Public: show single product
  async detail(ctx: Context) {
    const { id } = helpers.getQuery(ctx, { mergeParams: true });
    const product = ProductModel.getById(Number(id));
    if (!product) {
      ctx.response.status = 404;
      ctx.response.body = "Product not found";
      return;
    }
    const category = CategoryModel.getById(product.category_id);
    ctx.response.body = await renderFile("products/detail.eta", { product, category });
  },

  // Admin: dashboard
  async dashboard(ctx: Context) {
    ctx.response.body = await renderFile("admin/dashboard.eta", {});
  },

  // Admin: list all products (with admin actions)
  async adminList(ctx: Context) {
    const products = ProductModel.getAll();
    const categories = CategoryModel.getAll();
    ctx.response.body = await renderFile("admin/products.eta", { products, categories });
  },

  // Admin: show create form
  async newForm(ctx: Context) {
    const categories = CategoryModel.getAll();
    ctx.response.body = await renderFile("admin/new.eta", { categories, errors: {}, product: {} });
  },

  // Admin: handle create
  async create(ctx: Context) {
    const body = await ctx.request.body({ type: "form" }).value;
    const errors: Record<string, string> = {};

    const name = body.get("name")?.trim();
    const description = body.get("description")?.trim();
    const price = body.get("price")?.trim();
    const category_id = body.get("category_id")?.trim();
    const image_url = body.get("image_url")?.trim() || null;

    if (!name) errors.name = "Name is required";
    if (!price) errors.price = "Price is required";
    else if (isNaN(Number(price))) errors.price = "Price must be a number";
    if (!category_id) errors.category_id = "Category is required";

    if (Object.keys(errors).length > 0) {
      const categories = CategoryModel.getAll();
      ctx.response.status = 400;
      ctx.response.body = await renderFile("admin/new.eta", {
        categories,
        errors,
        product: { name, description, price, category_id, image_url },
      });
      return;
    }

    ProductModel.create({
      name,
      description,
      price: Number(price),
      category_id: Number(category_id),
      image_url,
    });

    ctx.response.status = 303;
    ctx.response.redirect("/admin/products");
  },

  // Admin: show edit form
  async editForm(ctx: Context) {
    const { id } = helpers.getQuery(ctx, { mergeParams: true });
    const product = ProductModel.getById(Number(id));
    if (!product) {
      ctx.response.status = 404;
      ctx.response.body = "Product not found";
      return;
    }
    const categories = CategoryModel.getAll();
    ctx.response.body = await renderFile("admin/edit.eta", { product, categories, errors: {} });
  },

  // Admin: handle update
  async update(ctx: Context) {
    const { id } = helpers.getQuery(ctx, { mergeParams: true });
    const body = await ctx.request.body({ type: "form" }).value;
    const errors: Record<string, string> = {};

    const name = body.get("name")?.trim();
    const description = body.get("description")?.trim();
    const price = body.get("price")?.trim();
    const category_id = body.get("category_id")?.trim();
    const image_url = body.get("image_url")?.trim() || null;

    if (!name) errors.name = "Name is required";
    if (!price) errors.price = "Price is required";
    else if (isNaN(Number(price))) errors.price = "Price must be a number";
    if (!category_id) errors.category_id = "Category is required";

    if (Object.keys(errors).length > 0) {
      const categories = CategoryModel.getAll();
      const product = { id: Number(id), name, description, price: Number(price), category_id: Number(category_id), image_url };
      ctx.response.status = 400;
      ctx.response.body = await renderFile("admin/edit.eta", {
        product,
        categories,
        errors,
      });
      return;
    }

    ProductModel.update(Number(id), {
      name,
      description,
      price: Number(price),
      category_id: Number(category_id),
      image_url,
    });

    ctx.response.status = 303;
    ctx.response.redirect("/admin/products");
  },

  // Admin: handle delete
  async delete(ctx: Context) {
    const { id } = helpers.getQuery(ctx, { mergeParams: true });
    ProductModel.delete(Number(id));
    ctx.response.status = 303;
    ctx.response.redirect("/admin/products");
  },
};