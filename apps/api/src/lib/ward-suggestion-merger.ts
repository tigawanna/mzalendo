import { eq, sql } from "drizzle-orm";
import type { DrizzleDB } from "@api/db/pg/client";
import { kenyaWards, wardSuggestions } from "@api/db/schema";

export async function mergeWardSuggestion(
  db: DrizzleDB,
  suggestion: typeof wardSuggestions.$inferSelect,
) {
  switch (suggestion.suggestionType) {
    case "boundary_edit":
      return mergeBoundaryEdit(db, suggestion);
    case "name_edit":
      return mergeNameEdit(db, suggestion);
    case "new_ward":
      return mergeNewWard(db, suggestion);
    case "remove_ward":
      return mergeRemoveWard(db, suggestion);
  }
}

async function mergeBoundaryEdit(
  db: DrizzleDB,
  suggestion: typeof wardSuggestions.$inferSelect,
) {
  if (!suggestion.wardId || !suggestion.proposedGeometry) {
    throw new Error("Boundary edit requires wardId and proposedGeometry");
  }

  await db.execute(
    sql`UPDATE kenya_wards SET geometry = ST_GeomFromGeoJSON(${suggestion.proposedGeometry}) WHERE id = ${suggestion.wardId}`,
  );
}

async function mergeNameEdit(
  db: DrizzleDB,
  suggestion: typeof wardSuggestions.$inferSelect,
) {
  if (!suggestion.wardId || !suggestion.proposedName) {
    throw new Error("Name edit requires wardId and proposedName");
  }

  await db
    .update(kenyaWards)
    .set({ name: suggestion.proposedName })
    .where(eq(kenyaWards.id, suggestion.wardId));
}

async function mergeNewWard(
  db: DrizzleDB,
  suggestion: typeof wardSuggestions.$inferSelect,
) {
  if (!suggestion.proposedName || !suggestion.proposedConstituencyId) {
    throw new Error("New ward requires proposedName and proposedConstituencyId");
  }

  const geomSql = suggestion.proposedGeometry
    ? sql`ST_GeomFromGeoJSON(${suggestion.proposedGeometry})`
    : sql`ST_GeomFromText('MULTIPOLYGON EMPTY', 4326)`;

  await db.execute(
    sql`INSERT INTO kenya_wards (name, ward_code, constituency_id, geometry) VALUES (${suggestion.proposedName}, ${suggestion.proposedWardCode ?? ""}, ${suggestion.proposedConstituencyId}, ${geomSql})`,
  );
}

async function mergeRemoveWard(
  db: DrizzleDB,
  suggestion: typeof wardSuggestions.$inferSelect,
) {
  if (!suggestion.wardId) {
    throw new Error("Remove ward requires wardId");
  }

  await db.delete(kenyaWards).where(eq(kenyaWards.id, suggestion.wardId));
}
