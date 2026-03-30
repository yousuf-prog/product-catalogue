// models/UserModel.ts

import { getDb } from "../db/db.ts";

export interface User {
  id: number;
  username: string;
  password_hash: string;
}

export const UserModel = {
  findByUsername(username: string): User | undefined {
    const db = getDb();
    const result = db.query("SELECT id, username, password_hash FROM users WHERE username = ?", [username]);
    if (result.length === 0) return undefined;
    const [id, uname, hash] = result[0];
    return { id, username: uname, password_hash: hash };
  },
};