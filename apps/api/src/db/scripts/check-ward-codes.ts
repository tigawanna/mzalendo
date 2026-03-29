import * as dotenv from "dotenv";
dotenv.config({ path: ".dev.vars" });

import { asc } from "drizzle-orm";
import { pgDrizzle } from "../client/pg-drizzle";
import { kenyaWards } from "../schema";

async function checkWardCodes() {
  const db = pgDrizzle(process.env.DATABASE_URL!);

  const rows = await db
    .select({ wardCode: kenyaWards.wardCode })
    .from(kenyaWards)
    .orderBy(asc(kenyaWards.wardCode));

  if (rows.length === 0) {
    console.log("No wards found in the database.");
    return;
  }

  const codes = rows.map((r) => Number(r.wardCode));
  const gaps: { after: number; expected: number; found: number }[] = [];

  for (let i = 1; i < codes.length; i++) {
    const prev = codes[i - 1];
    const curr = codes[i];
    if (curr !== prev + 1) {
      gaps.push({ after: prev, expected: prev + 1, found: curr });
    }
  }

  console.log(`Total wards: ${codes.length}`);
  console.log(`Range: ${codes[0]} → ${codes[codes.length - 1]}`);

  if (gaps.length === 0) {
    console.log("All ward codes are sequential.");
  } else {
    console.log(`\nFound ${gaps.length} gap(s):\n`);
    for (const gap of gaps) {
      const missing = gap.found - gap.expected;
      console.log(
        `  After ${gap.after}: expected ${gap.expected}, found ${gap.found} (${missing} missing)`,
      );
    }
  }

  process.exit(0);
}

checkWardCodes();
