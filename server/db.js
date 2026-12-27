/** One small query interface over SQLite (default, no setup) or MariaDB/MySQL (when DB_HOST is set). */
import fs from "node:fs";
import path from "node:path";

export const DATA_DIR = path.resolve(process.env.DATA_DIR ?? path.join(import.meta.dirname, "data"));
fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });

const schema = (long) => [
  `CREATE TABLE IF NOT EXISTS users (email VARCHAR(190) PRIMARY KEY, pass VARCHAR(300) NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (token VARCHAR(64) PRIMARY KEY, email VARCHAR(190) NOT NULL, expires BIGINT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS pages (path VARCHAR(190) PRIMARY KEY, draft ${long}, published ${long}, hidden INTEGER NOT NULL DEFAULT 0, updated BIGINT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS revisions (id VARCHAR(32) PRIMARY KEY, path VARCHAR(190) NOT NULL, data ${long} NOT NULL, created BIGINT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY, data ${long} NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS media (id VARCHAR(32) PRIMARY KEY, name VARCHAR(190) NOT NULL, url VARCHAR(300) NOT NULL, size BIGINT NOT NULL, created BIGINT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS leads (id VARCHAR(32) PRIMARY KEY, form VARCHAR(100) NOT NULL, data ${long} NOT NULL, created BIGINT NOT NULL)`,
];

let run;
if (process.env.DB_HOST) {
  const mysql = await import("mysql2/promise");
  const pool = mysql.createPool({
    host: process.env.DB_HOST, port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, charset: "utf8mb4",
  });
  run = async (sql, args = []) => (await pool.execute(sql, args))[0];
  for (const sql of schema("LONGTEXT")) await run(sql);
} else {
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(path.join(DATA_DIR, "cms.db"));
  run = async (sql, args = []) => {
    const statement = db.prepare(sql);
    return /^\s*select/i.test(sql) ? statement.all(...args) : statement.run(...args);
  };
  for (const sql of schema("TEXT")) await run(sql);
}

export const query = run;
export const one = async (sql, args) => (await run(sql, args))[0];
