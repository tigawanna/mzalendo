import { eq, sql } from "drizzle-orm";
import { kenyaCounties } from "@api/db/schema/counties";
import { kenyaConstituencies } from "@api/db/schema/constituencies";
import { kenyaWards } from "@api/db/schema/wards";
import { kenyaGovernors } from "@api/db/schema/governors";
import { kenyaMPs } from "@api/db/schema/mps";
import { kenyaMCAs } from "@api/db/schema/mcas";
import type { getDrizzleInstance } from "@api/db/pg/client";
import type {
  SuggestionType,
  TargetType,
  NameEditPayload,
  NewEntityPayload,
  LeaderAssignmentPayload,
} from "@repo/isomorphic/suggestion-types";

type Db = ReturnType<typeof getDrizzleInstance>;

interface MergeParams {
  db: Db;
  suggestionType: SuggestionType;
  targetType: TargetType;
  targetId: number | null;
  payload: Record<string, unknown>;
  proposedGeometry: string | null;
}

const TARGET_TABLE_MAP = {
  county: kenyaCounties,
  constituency: kenyaConstituencies,
  ward: kenyaWards,
} as const;

function getTargetTable(targetType: TargetType) {
  if (targetType in TARGET_TABLE_MAP) {
    return TARGET_TABLE_MAP[targetType as keyof typeof TARGET_TABLE_MAP];
  }
  return null;
}

async function mergeBoundaryEdit({ db, targetType, targetId, proposedGeometry }: MergeParams) {
  if (!targetId || !proposedGeometry) {
    throw new Error("Boundary edit requires targetId and proposedGeometry");
  }

  const tableNameMap: Record<string, string> = {
    county: "kenya_counties",
    constituency: "kenya_constituencies",
    ward: "kenya_wards",
  };

  const tableName = tableNameMap[targetType];
  if (!tableName) {
    throw new Error(`Cannot edit boundary on target type: ${targetType}`);
  }

  await db.execute(
    sql`UPDATE ${sql.identifier(tableName)} SET geometry = ST_GeomFromGeoJSON(${proposedGeometry}) WHERE id = ${targetId}`,
  );
}

async function mergeNameEdit({ db, targetType, targetId, payload }: MergeParams) {
  if (!targetId) {
    throw new Error("Name edit requires targetId");
  }

  const table = getTargetTable(targetType);
  if (!table) {
    throw new Error(`Cannot edit name on target type: ${targetType}`);
  }

  const { proposedName } = payload as unknown as NameEditPayload;

  await db
    .update(table)
    .set({ name: proposedName } as Record<string, unknown>)
    .where(eq(table.id, targetId));
}

async function mergeNewEntity({ db, targetType, payload, proposedGeometry }: MergeParams) {
  const data = payload as unknown as NewEntityPayload;

  const geomSql = proposedGeometry
    ? sql`ST_GeomFromGeoJSON(${proposedGeometry})`
    : sql`ST_GeomFromText('MULTIPOLYGON EMPTY', 4326)`;

  switch (targetType) {
    case "county":
      await db.execute(
        sql`INSERT INTO kenya_counties (name, code, geometry) VALUES (${data.proposedName}, ${Number(data.proposedCode ?? 0)}, ${geomSql})`,
      );
      break;

    case "constituency":
      await db.execute(
        sql`INSERT INTO kenya_constituencies (name, code, county_id, geometry) VALUES (${data.proposedName}, ${Number(data.proposedCode ?? 0)}, ${data.parentId}, ${geomSql})`,
      );
      break;

    case "ward":
      await db.execute(
        sql`INSERT INTO kenya_wards (name, ward_code, constituency_id, geometry) VALUES (${data.proposedName}, ${data.proposedCode ?? ""}, ${data.parentId}, ${geomSql})`,
      );
      break;

    default:
      throw new Error(`Cannot create new entity for target type: ${targetType}`);
  }
}

async function mergeRemoveEntity({ db, targetType, targetId }: MergeParams) {
  if (!targetId) {
    throw new Error("Remove entity requires targetId");
  }

  const table = getTargetTable(targetType);
  if (!table) {
    throw new Error(`Cannot remove target type: ${targetType}`);
  }

  await db.delete(table).where(eq(table.id, targetId));
}

async function mergeLeaderAssignment({ db, payload }: MergeParams) {
  const data = payload as unknown as LeaderAssignmentPayload;

  switch (data.entityType) {
    case "county":
      await db.insert(kenyaGovernors).values({
        name: data.leaderName,
        countyId: data.entityId,
        partyId: data.partyId,
        fromDate: data.fromDate,
        toDate: data.toDate ?? null,
      });
      break;

    case "constituency":
      await db.insert(kenyaMPs).values({
        name: data.leaderName,
        constituencyId: data.entityId,
        partyId: data.partyId,
        fromDate: data.fromDate,
        toDate: data.toDate ?? null,
      });
      break;

    case "ward":
      await db.insert(kenyaMCAs).values({
        name: data.leaderName,
        wardId: data.entityId,
        partyId: data.partyId,
        fromDate: data.fromDate,
        toDate: data.toDate ?? null,
      });
      break;

    default:
      throw new Error(`Unknown entity type for leader: ${data.entityType}`);
  }
}

const MERGE_HANDLERS: Record<SuggestionType, (params: MergeParams) => Promise<void>> = {
  boundary_edit: mergeBoundaryEdit,
  name_edit: mergeNameEdit,
  new_entity: mergeNewEntity,
  remove_entity: mergeRemoveEntity,
  leader_assignment: mergeLeaderAssignment,
};

export async function mergeSuggestion(params: MergeParams): Promise<void> {
  const handler = MERGE_HANDLERS[params.suggestionType];
  if (!handler) {
    throw new Error(`Unknown suggestion type: ${params.suggestionType}`);
  }
  await handler(params);
}
