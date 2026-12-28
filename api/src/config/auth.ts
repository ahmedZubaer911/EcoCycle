import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { admin as adminPlugin } from "better-auth/plugins";
import { ac, rolePermissions } from "./permissions.js";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { customerRegistrationSchema } from "../modules/users/user.validation.js";

import { env } from "./env.js";
import { authDatabase, authMongoClient } from "./auth-db.js";

export const auth = betterAuth({
  appName: "EcoCycle",

  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,

  trustedOrigins: [env.CLIENT_URL],

  database: mongodbAdapter(authDatabase, {
    client: authMongoClient,
  }),

  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
  },

  user: {
    additionalFields: {
      phoneNumber: {
        type: "string",
        required: false,
        input: true,
      },
      address: {
        type: "string",
        required: false,
        input: true,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
      serviceAreaIds: {
        type: "string[]",
        required: false,
        defaultValue: [],
        input: false,
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") {
        return;
      }

      const validation = customerRegistrationSchema.safeParse(ctx.body);

      if (!validation.success) {
        throw new APIError("BAD_REQUEST", {
          message: validation.error.issues
            .map((issue) => issue.message)
            .join(", "),
        });
      }

      return {
        context: {
          ...ctx,
          body: {
            ...validation.data,
            ...(typeof ctx.body?.callbackURL === "string"
              ? { callbackURL: ctx.body.callbackURL }
              : {}),
          },
        },
      };
    }),
  },

  plugins: [
    adminPlugin({
      ac,
      defaultRole: "CUSTOMER",
      roles: rolePermissions,
    }),
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
        }),
      },
    }),
  ],
});
