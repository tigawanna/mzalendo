import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";

export const USER_ROLES = ["admin", "moderator", "user"] as const;
export type UserRole = (typeof USER_ROLES)[number];

const statement = {
  ...defaultStatements,
  county: ["list", "view", "create", "update", "delete"],
  constituency: ["list", "view", "create", "update", "delete"],
  ward: ["list", "view", "create", "update", "delete"],
  party: ["list", "view", "create", "update", "delete"],
  governor: ["list", "view", "create", "update", "delete"],
  mp: ["list", "view", "create", "update", "delete"],
  mca: ["list", "view", "create", "update", "delete"],
  suggestion: ["create", "list", "view", "review"],
} as const;

export const ac = createAccessControl(statement);

export const adminRole = ac.newRole({
  user: ["create", "list", "set-role", "ban", "impersonate", "delete", "set-password"],
  session: ["list", "revoke", "delete"],
  county: ["list", "view", "create", "update", "delete"],
  constituency: ["list", "view", "create", "update", "delete"],
  ward: ["list", "view", "create", "update", "delete"],
  party: ["list", "view", "create", "update", "delete"],
  governor: ["list", "view", "create", "update", "delete"],
  mp: ["list", "view", "create", "update", "delete"],
  mca: ["list", "view", "create", "update", "delete"],
  suggestion: ["create", "list", "view", "review"],
});

export const moderatorRole = ac.newRole({
  user: ["list"],
  session: ["list"],
  county: ["list", "view", "create", "update", "delete"],
  constituency: ["list", "view", "create", "update", "delete"],
  ward: ["list", "view", "create", "update", "delete"],
  party: ["list", "view", "create", "update", "delete"],
  governor: ["list", "view", "create", "update", "delete"],
  mp: ["list", "view", "create", "update", "delete"],
  mca: ["list", "view", "create", "update", "delete"],
  suggestion: ["create", "list", "view", "review"],
});

export const userRole = ac.newRole({
  user: ["list"],
  session: ["list"],
  county: ["list", "view"],
  constituency: ["list", "view"],
  ward: ["list", "view"],
  party: ["list", "view"],
  governor: ["list", "view"],
  mp: ["list", "view"],
  mca: ["list", "view"],
  suggestion: ["create", "list", "view"],
});
