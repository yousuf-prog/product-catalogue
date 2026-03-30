// models/CategoryModel.ts

import { getDb } from "../db/db.ts";

export interface Category {
  id: number;
  name: string;
}

export const CategoryModel = {
  getAll(): Category[] {
    const db = getDb();
    return db.query("SELECT id, name FROM categories ORDER BY name").map(
      ([id, name]) => ({ id, name })
    );
  },

  getById(id: number): Category | undefined {
    const db = getDb();
    const result = db.query("SELECT id, name FROM categories WHERE id = ?", [id]);
    if (result.length === 0) return undefined;
    const [rowId, name] = result[0];
    return { id: rowId, name };
  },
};