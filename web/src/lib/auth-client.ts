import { createAuthClient } from "better-auth/react";
import {
  adminClient,
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        phoneNumber: {
          type: "string",
        },
        address: {
          type: "string",
        },
        role: {
          type: "string",
          required: true,
          defaultValue: "CUSTOMER",
        },
      },
    }),
    adminClient(),
    jwtClient(),
  ],
});
