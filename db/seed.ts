// db/seed.ts

import { getDb } from "./db.ts";
import * as bcrypt from "bcrypt";

export async function seed() {
  const db = getDb();

  // Seed categories (using INSERT OR IGNORE to avoid duplicates)
  const categories = ["Electronics", "Fashion", "Perfumes", "Souvenirs"];
  for (const cat of categories) {
    db.query("INSERT OR IGNORE INTO categories (name) VALUES (?)", [cat]);
  }

  // Seed admin user (only if not exists)
  const adminExists = db.query("SELECT id FROM users WHERE username = ?", ["admin"]).length > 0;
  if (!adminExists) {
    const hash = await bcrypt.hash("admin123");
    db.query("INSERT INTO users (username, password_hash) VALUES (?, ?)", ["admin", hash]);
  }

  // Seed sample products only if products table is empty
  const productCount = db.query("SELECT COUNT(*) FROM products")[0][0] as number;
  if (productCount === 0) {
    const catIds = db.query("SELECT id, name FROM categories");
    const catMap = Object.fromEntries(catIds.map(([id, name]) => [name as string, id as number]));

    const products = [
      ["Dubai Gold Earrings", "Elegant 18k gold earrings", 450.00, catMap["Fashion"], "/images/gold-earrings.jpg"],
      ["Arabian Oud Perfume", "Rich, long-lasting oud fragrance", 320.00, catMap["Perfumes"], "/images/oud.jpg"],
      ["Mini Burj Khalifa Model", "Handcrafted souvenir", 85.00, catMap["Souvenirs"], "/images/burj-model.jpg"],
      ["Smartphone with Dual SIM", "Latest model with great camera", 1299.00, catMap["Electronics"], "/images/phone.jpg"],
    ];

    for (const [name, desc, price, catId, img] of products) {
      db.query(
        "INSERT INTO products (name, description, price, category_id, image_url) VALUES (?, ?, ?, ?, ?)",
        [name, desc, price, catId, img],
      );
    }
  }
}
