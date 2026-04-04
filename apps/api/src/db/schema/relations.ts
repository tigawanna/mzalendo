import { relations } from "drizzle-orm";
import { kenyaCounties } from "./counties";
import { kenyaConstituencies } from "./constituencies";
import { kenyaWards } from "./wards";
import { kenyaParties } from "./parties";
import { kenyaGovernors } from "./governors";
import { kenyaMPs } from "./mps";
import { kenyaMCAs } from "./mcas";

export const kenyaCountiesRelations = relations(kenyaCounties, ({ many }) => ({
  constituencies: many(kenyaConstituencies),
  governors: many(kenyaGovernors),
}));

export const kenyaConstituenciesRelations = relations(
  kenyaConstituencies,
  ({ one, many }) => ({
    county: one(kenyaCounties, {
      fields: [kenyaConstituencies.countyId],
      references: [kenyaCounties.id],
    }),
    wards: many(kenyaWards),
    mps: many(kenyaMPs),
  }),
);

export const kenyaWardsRelations = relations(kenyaWards, ({ one, many }) => ({
  constituency: one(kenyaConstituencies, {
    fields: [kenyaWards.constituencyId],
    references: [kenyaConstituencies.id],
  }),
  mcas: many(kenyaMCAs),
}));

export const kenyaPartiesRelations = relations(kenyaParties, ({ many }) => ({
  governors: many(kenyaGovernors),
  mps: many(kenyaMPs),
  mcas: many(kenyaMCAs),
}));

export const kenyaGovernorsRelations = relations(kenyaGovernors, ({ one }) => ({
  county: one(kenyaCounties, {
    fields: [kenyaGovernors.countyId],
    references: [kenyaCounties.id],
  }),
  party: one(kenyaParties, {
    fields: [kenyaGovernors.partyId],
    references: [kenyaParties.id],
  }),
}));

export const kenyaMPsRelations = relations(kenyaMPs, ({ one }) => ({
  constituency: one(kenyaConstituencies, {
    fields: [kenyaMPs.constituencyId],
    references: [kenyaConstituencies.id],
  }),
  party: one(kenyaParties, {
    fields: [kenyaMPs.partyId],
    references: [kenyaParties.id],
  }),
}));

export const kenyaMCAsRelations = relations(kenyaMCAs, ({ one }) => ({
  ward: one(kenyaWards, {
    fields: [kenyaMCAs.wardId],
    references: [kenyaWards.id],
  }),
  party: one(kenyaParties, {
    fields: [kenyaMCAs.partyId],
    references: [kenyaParties.id],
  }),
}));
