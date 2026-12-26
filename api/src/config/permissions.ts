import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access";

export const ac = createAccessControl(defaultStatements);

export const adminRole = ac.newRole({
  ...adminAc.statements,
});

export const operatorRole = ac.newRole({});

export const customerRole = ac.newRole({});

export const rolePermissions = {
  ADMIN: adminRole,
  OPERATOR: operatorRole,
  CUSTOMER: customerRole,
};
