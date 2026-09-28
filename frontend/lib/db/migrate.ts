/**
 * BharatSetu AI - Production Database Migration Runner
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 * 
 * Executes production PostgreSQL schema migration on Supabase using direct pool connection.
 */

import { Pool } from "pg";
import { PRODUCTION_SCHEMA_SQL } from "./migration-sql";

export async function runDatabaseMigrations(): Promise<{
  success: boolean;
  message: string;
  tables?: string[];
  error?: string;
}> {
  const connectionString =
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.DATABASE_URL;

  if (!connectionString || connectionString.includes("[SENSITIVE]")) {
    return {
      success: false,
      message: "No valid PostgreSQL connection string found in environment variables.",
      error: "MISSING_POSTGRES_URL"
    };
  }

  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  let client;
  try {
    client = await pool.connect();

    // Execute the complete schema
    await client.query(PRODUCTION_SCHEMA_SQL);

    // Verify created tables
    const res = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);

    const tables = res.rows.map((r: any) => r.table_name);

    return {
      success: true,
      message: "Supabase production database schema executed and verified successfully.",
      tables
    };
  } catch (err: any) {
    console.error("[Database Migration Error]:", err);
    return {
      success: false,
      message: err?.message || "Failed to execute database migration.",
      error: String(err)
    };
  } finally {
    if (client) client.release();
    await pool.end().catch(() => {});
  }
}
