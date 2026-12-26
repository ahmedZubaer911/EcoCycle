import type { JWTPayload } from "jose";

declare global {
  namespace Express {
    interface Request {
      authUser?: {
        id: string;
        claims: JWTPayload;
      };
    }
  }
}

export {};
