import Database from "better-sqlite3";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const CWD = process.cwd();
const D1_STATE_DIR = resolve(
  CWD,
  ".wrangler/state/v3/d1/miniflare-D1DatabaseObject",
);
const MIGRATION_PATH = resolve(
  CWD,
  "src/db/d1/drizzle/migrations/0000_boring_black_queen.sql",
);
const OUTPUT_PATH = resolve(CWD, "d1-seed.sql");

const TABLE_ORDER = [
  "counties",
  "parties",
  "constituencies",
  "wards",
  "governors",
  "mps",
  "mcas",
] as const;

const STMT_CHAR_LIMIT = 90_000;
const CHUNK_SIZE = 80_000;

interface SchemaBlock {
  createTable: string;
  indexes: string[];
}

interface InsertResult {
  statements: string[];
  rowCount: number;
  splitCount: number;
}

function findLocalDb(): string {
  const files = readdirSync(D1_STATE_DIR).filter((f) => f.endsWith(".sqlite"));
  if (files.length === 0) {
    throw new Error(
      `No .sqlite file found in ${D1_STATE_DIR}. Run 'wrangler dev' first.`,
    );
  }
  return resolve(D1_STATE_DIR, files[0]);
}

function escapeSQL(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return String(value);
  return `'${String(value).replace(/'/g, "''")}'`;
}

function splitString(str: string, size: number): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < str.length; i += size) {
    chunks.push(str.slice(i, i + size));
  }
  return chunks;
}

function parseMigration(raw: string): Map<string, SchemaBlock> {
  const parts = raw
    .split("--> statement-breakpoint")
    .map((s) => s.trim())
    .filter(Boolean);

  const blocks = new Map<string, SchemaBlock>();

  for (const part of parts) {
    const tableMatch = part.match(/^CREATE TABLE `(\w+)`/);
    if (tableMatch) {
      const name = tableMatch[1];
      const existing = blocks.get(name);
      if (existing) {
        existing.createTable = part;
      } else {
        blocks.set(name, { createTable: part, indexes: [] });
      }
      continue;
    }

    const indexMatch = part.match(/\bON `(\w+)`/);
    if (indexMatch) {
      const name = indexMatch[1];
      const existing = blocks.get(name);
      if (existing) {
        existing.indexes.push(part);
      } else {
        blocks.set(name, { createTable: "", indexes: [part] });
      }
    }
  }

  return blocks;
}

function buildOrderedSchema(blocks: Map<string, SchemaBlock>): string[] {
  const lines: string[] = [];
  for (const table of TABLE_ORDER) {
    const block = blocks.get(table);
    if (!block?.createTable) continue;
    lines.push(block.createTable);
    for (const idx of block.indexes) {
      lines.push(idx);
    }
    lines.push("");
  }
  return lines;
}

function generateInserts(
  db: Database.Database,
  table: string,
): InsertResult {
  const rows = db
    .prepare(`SELECT * FROM "${table}"`)
    .all() as Record<string, unknown>[];
  if (rows.length === 0) return { statements: [], rowCount: 0, splitCount: 0 };

  const columns = Object.keys(rows[0]);
  const geoIdx = columns.indexOf("geometry");
  const colList = columns.map((c) => `\`${c}\``).join(", ");
  const header = `INSERT INTO \`${table}\` (${colList}) VALUES`;
  const result: InsertResult = {
    statements: [],
    rowCount: rows.length,
    splitCount: 0,
  };

  for (const row of rows) {
    const values = columns.map((col) => escapeSQL(row[col]));
    const fullStmt = `${header} (${values.join(", ")});`;

    if (fullStmt.length <= STMT_CHAR_LIMIT || geoIdx === -1) {
      result.statements.push(fullStmt);
      continue;
    }

    result.splitCount++;
    const geo = String(row.geometry);
    const chunks = splitString(geo, CHUNK_SIZE);
    const rowId = row.id;

    values[geoIdx] = escapeSQL(chunks[0]);
    result.statements.push(`${header} (${values.join(", ")});`);

    for (let i = 1; i < chunks.length; i++) {
      result.statements.push(
        `UPDATE \`${table}\` SET \`geometry\` = \`geometry\` || ${escapeSQL(chunks[i])} WHERE \`id\` = ${rowId};`,
      );
    }
  }

  return result;
}

function main(): void {
  const dbPath = findLocalDb();
  console.log(`DB: ${dbPath}`);

  const sqlite = new Database(dbPath, { readonly: true });

  const output: string[] = [
    "-- D1 seed: Kenya administrative boundaries",
    `-- Generated: ${new Date().toISOString()}`,
    "",
    "PRAGMA defer_foreign_keys = true;",
    "",
    "-- Schema (FK-dependency order)",
  ];

  const migrationRaw = readFileSync(MIGRATION_PATH, "utf-8");
  const schemaBlocks = parseMigration(migrationRaw);
  output.push(...buildOrderedSchema(schemaBlocks));

  let totalRows = 0;
  let totalSplits = 0;

  output.push("-- Data (FK-dependency order)");
  output.push("");

  for (const table of TABLE_ORDER) {
    const { statements, rowCount, splitCount } = generateInserts(
      sqlite,
      table,
    );
    if (statements.length === 0) continue;

    const splitNote =
      splitCount > 0 ? ` (${splitCount} geometry splits)` : "";
    output.push(`-- ${table}: ${rowCount} rows${splitNote}`);
    output.push(...statements);
    output.push("");

    totalRows += rowCount;
    totalSplits += splitCount;
  }

  sqlite.close();

  const sql = output.join("\n");
  writeFileSync(OUTPUT_PATH, sql, "utf-8");

  const sizeMB = (Buffer.byteLength(sql) / 1024 / 1024).toFixed(1);
  console.log(`\nExported: ${OUTPUT_PATH}`);
  console.log(
    `Size: ${sizeMB} MB | Rows: ${totalRows} | Geometry splits: ${totalSplits}`,
  );
  console.log(`\nTo import to remote D1:`);
  console.log(
    `  npx wrangler d1 execute mzalendo --remote --file=d1-seed.sql`,
  );
}

main();
