import type { Metadata } from "next";
import { safeRedirectPath } from "@/lib/redirects";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Sign in | Self-Reliance Plan",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const parameters = await searchParams;
  const requestedPath = Array.isArray(parameters.next)
    ? parameters.next[0]
    : parameters.next;
  const nextPath = safeRedirectPath(requestedPath);
  const isConfigured = isSupabaseConfigured();

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Private member access</p>
        <h1>Sign in</h1>
        <p className="intro">
          Enter your invited email address. We&apos;ll email you a secure,
          one-time sign-in link.
        </p>

        {isConfigured ? (
          <LoginForm nextPath={nextPath} />
        ) : (
          <p className="auth-error" role="alert">
            Supabase is not set up yet. Add the two Supabase values from
            <code> .env.local</code>, then restart the app.
          </p>
        )}

        <p className="auth-footnote">
          Access is invite-only. Ask the site administrator if you need an
          account.
        </p>
      </section>
    </main>
  );
}
