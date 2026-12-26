import { auth } from "../../config/auth.js";
import type { CreateOperatorInput } from "./user.validation.js";

const createOperator = async (input: CreateOperatorInput, headers: Headers) => {
  const { name, email, password, phoneNumber, address } = input;

  const result = await auth.api.createUser({
    body: {
      name,
      email,
      password,
      role: "OPERATOR",
      data: {
        phoneNumber,
        address,
      },
    },
    headers,
  });

  return result;
};

export default {
  createOperator,
};
