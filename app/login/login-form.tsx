"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type LoginFormProps = {
  nextPath: string;
};

export default function LoginForm({ nextPath }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function sendSignInLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");
    setIsSending(true);

    try {
      const supabase = createClient();
      const callback = new URL("/auth/confirm", window.location.origin);
      callback.searchParams.set("next", nextPath);

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: callback.toString(),
        },
      });

      if (error) {
        throw error;
      }

      setMessage(
        "If this email has an invited account, a sign-in link is on its way.",
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We could not send the sign-in link. Please try again.",
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={sendSignInLink}>
      <label className="text-field" htmlFor="login-email">
        <span>Email address</span>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          required
          value={email}
          onChange={(event) => setEmail(event.currentTarget.value)}
        />
      </label>

      {message && (
        <p className="auth-success" role="status" aria-live="polite">
          {message}
        </p>
      )}
      {errorMessage && (
        <p className="auth-error" role="alert" aria-live="assertive">
          {errorMessage}
        </p>
      )}

      <button className="auth-submit" type="submit" disabled={isSending}>
        {isSending ? "Sending link..." : "Email sign-in link"}
      </button>
    </form>
  );
}
