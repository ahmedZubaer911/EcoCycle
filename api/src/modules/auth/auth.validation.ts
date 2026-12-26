import { z } from "zod";
import { ALL_USER_ROLES } from "../../constants/roles.js";

export const userRoleSchema = z.enum(ALL_USER_ROLES);
