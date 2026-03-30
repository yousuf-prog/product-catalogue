// models/ProductModel.ts

import { getDb } from "../db/db.ts";

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category_id: number;
  image_url: string | null;
  created_at: Date;
  updated_at: Date;
}

export const ProductModel = {
  getAll(): Product[] {
    const db = getDb();
    return db.query(
      "SELECT id, name, description, price, category_id, image_url, created_at, updated_at FROM products ORDER BY created_at DESC"
    ).map(row => ({
      id: row[0] as number,
      name: row[1] as string,
      description: row[2] as string,
      price: row[3] as number,
      category_id: row[4] as number,
      image_url: row[5] as string | null,
      created_at: new Date(row[6] as string),
      updated_at: new Date(row[7] as string),
    }));
  },

  getById(id: number): Product | undefined {
    const db = getDb();
    const result = db.query(
      "SELECT id, name, description, price, category_id, image_url, created_at, updated_at FROM products WHERE id = ?",
      [id]
    );
    if (result.length === 0) return undefined;
    const row = result[0];
    return {
      id: row[0] as number,
      name: row[1] as string,
      description: row[2] as string,
      price: row[3] as number,
      category_id: row[4] as number,
      image_url: row[5] as string | null,
      created_at: new Date(row[6] as string),
      updated_at: new Date(row[7] as string),
    };
  },

  create(product: Omit<Product, "id" | "created_at" | "updated_at">): number {
    const db = getDb();
    db.query(
      "INSERT INTO products (name, description, price, category_id, image_url) VALUES (?, ?, ?, ?, ?)",
      [product.name, product.description, product.price, product.category_id, product.image_url]
    );
    return db.lastInsertRowId;
  },

  update(id: number, updates: Partial<Omit<Product, "id" | "created_at" | "updated_at">>): void {
    const db = getDb();
    const fields: string[] = [];
    const values: unknown[] = [];
    if (updates.name !== undefined) { fields.push("name = ?"); values.push(updates.name); }
    if (updates.description !== undefined) { fields.push("description = ?"); values.push(updates.description); }
    if (updates.price !== undefined) { fields.push("price = ?"); values.push(updates.price); }
    if (updates.category_id !== undefined) { fields.push("category_id = ?"); values.push(updates.category_id); }
    if (updates.image_url !== undefined) { fields.push("image_url = ?"); values.push(updates.image_url); }
    if (fields.length === 0) return;
    values.push(id);
    db.query(`UPDATE products SET ${fields.join(", ")} WHERE id = ?`, values);
  },

  delete(id: number): void {
    const db = getDb();
    db.query("DELETE FROM products WHERE id = ?", [id]);
  },
};
