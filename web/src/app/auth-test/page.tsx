"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function AuthTestPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [tokenReceived, setTokenReceived] = useState(false);

  const [jwtToken, setJwtToken] = useState<string | null>(null);
  const [protectedMessage, setProtectedMessage] = useState("");

  const handleRegister = async () => {
    setMessage("Registering...");

    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Registration successful! You are signed in.");
  };

  const handleLogin = async () => {
    setMessage("Logging in...");

    const { error } = await authClient.signIn.email({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Login successful!");
  };

  const handleGetToken = async () => {
    setMessage("Requesting JWT...");

    const { data, error } = await authClient.token();

    if (error) {
      setMessage(error.message);
      return;
    }

    if (!data?.token) {
      setMessage("No JWT token received.");
      return;
    }

    setJwtToken(data.token);
    setTokenReceived(true);
    setMessage("JWT generated successfully!");
  };

  const handleProtectedRequest = async () => {
    if (!jwtToken) {
      setProtectedMessage("Generate a JWT first.");
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/account/me`,
        {
          headers: {
            Authorization: `Bearer ${jwtToken}`,
          },
        },
      );

      const result = await response.json();

      setProtectedMessage(
        response.ok
          ? `Success! User ID: ${result.data.userId}`
          : result.message,
      );
    } catch {
      setProtectedMessage("Could not connect to the API.");
    }
  };

  return (
    <main className="mx-auto max-w-md space-y-5 p-8">
      <h1 className="text-2xl font-bold">EcoCycle Authentication Test</h1>

      <input
        className="w-full rounded border p-3"
        placeholder="Full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        className="w-full rounded border p-3"
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        className="w-full rounded border p-3"
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleRegister}
          className="rounded bg-green-700 px-4 py-2 text-white"
        >
          Register
        </button>

        <button
          onClick={handleLogin}
          className="rounded bg-blue-700 px-4 py-2 text-white"
        >
          Login
        </button>

        <button
          onClick={handleGetToken}
          className="rounded bg-gray-800 px-4 py-2 text-white"
        >
          Get JWT
        </button>

        <button
          onClick={handleProtectedRequest}
          disabled={!jwtToken}
          className="rounded bg-green-800 px-4 py-2 text-white disabled:opacity-50"
        >
          Test Protected API
        </button>

        <p role="status">{protectedMessage}</p>
      </div>

      <p role="status">{message}</p>

      {tokenReceived && (
        <p className="font-semibold text-green-700">
          JWT token received successfully!
        </p>
      )}
    </main>
  );
}
