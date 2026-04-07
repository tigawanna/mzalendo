import { relations } from "drizzle-orm";
import { user } from "./auth-schema";
import { kenyaCounties } from "./counties";
import { kenyaConstituencies } from "./constituencies";
import { kenyaWards } from "./wards";
import { kenyaParties } from "./parties";
import { kenyaGovernors } from "./governors";
import { kenyaMPs } from "./mps";
import { kenyaMCAs } from "./mcas";
import { userProfiles } from "./user-profiles";
import { suggestions } from "./suggestions";
import { wardSuggestions } from "./ward-suggestions";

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
  userProfiles: many(userProfiles),
  suggestions: many(wardSuggestions),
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

export const userProfileRelations = relations(userProfiles, ({ one }) => ({
  user: one(user, {
    fields: [userProfiles.userId],
    references: [user.id],
  }),
  ward: one(kenyaWards, {
    fields: [userProfiles.wardId],
    references: [kenyaWards.id],
  }),
}));

export const suggestionsRelations = relations(suggestions, ({ one }) => ({
  submitter: one(user, {
    fields: [suggestions.submittedBy],
    references: [user.id],
    relationName: "suggestionSubmitter",
  }),
  reviewer: one(user, {
    fields: [suggestions.reviewedBy],
    references: [user.id],
    relationName: "suggestionReviewer",
  }),
}));

export const wardSuggestionsRelations = relations(wardSuggestions, ({ one }) => ({
  ward: one(kenyaWards, {
    fields: [wardSuggestions.wardId],
    references: [kenyaWards.id],
  }),
  proposedConstituency: one(kenyaConstituencies, {
    fields: [wardSuggestions.proposedConstituencyId],
    references: [kenyaConstituencies.id],
  }),
  submitter: one(user, {
    fields: [wardSuggestions.submittedBy],
    references: [user.id],
    relationName: "wardSuggestionSubmitter",
  }),
  reviewer: one(user, {
    fields: [wardSuggestions.reviewedBy],
    references: [user.id],
    relationName: "wardSuggestionReviewer",
  }),
}));
