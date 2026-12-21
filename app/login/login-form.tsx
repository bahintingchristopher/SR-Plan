"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type LoginFormProps = {
  nextPath: string;
};

export default function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSigningIn(true);

    try {
      const supabase = createClient();
      const raw = username.trim();
      const email = raw.includes("@") ? raw : `${raw.toLowerCase()}@users.local`;

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      router.push(nextPath);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not sign in. Please try again.",
      );
      setIsSigningIn(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={signIn}>
      <label className="text-field" htmlFor="login-username">
        <span>Username</span>
        <input
          id="login-username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={username}
          onChange={(event) => setUsername(event.currentTarget.value)}
        />
      </label>

      <label className="text-field" htmlFor="login-password">
        <span>Password</span>
        <div className="password-field">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            title={showPassword ? "Hide password" : "Show password"}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.7" />
              {showPassword ? (
                <path d="M5 19 19 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              ) : null}
            </svg>
          </button>
        </div>
      </label>

      {errorMessage && (
        <p className="auth-error" role="alert" aria-live="assertive">
          {errorMessage}
        </p>
      )}

      <button className="auth-submit" type="submit" disabled={isSigningIn}>
        {isSigningIn ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
