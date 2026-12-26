import type { JWTPayload } from "jose";
import type { UserRole } from "../constants/roles.js";

declare global {
  namespace Express {
    interface Request {
      authUser?: {
        id: string;
        role: UserRole;
        claims: JWTPayload;
      };
    }
  }
}

export {};
