import type { Metadata } from "next";
import { safeRedirectPath } from "@/lib/redirects";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Sign in | Self-Reliance Plan",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[]; link?: string | string[] }>;
};

function linkMessage(value: string | undefined) {
  if (value === "expired") {
    return "That sign-in link has expired or was already used. Please request a new one.";
  }
  if (value === "invalid") {
    return "That sign-in link is invalid. Please request a new one.";
  }
  return null;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const parameters = await searchParams;
  const requestedPath = Array.isArray(parameters.next)
    ? parameters.next[0]
    : parameters.next;
  const requestedLink = Array.isArray(parameters.link)
    ? parameters.link[0]
    : parameters.link;
  const nextPath = safeRedirectPath(requestedPath);
  const isConfigured = isSupabaseConfigured();
  const linkError = linkMessage(requestedLink);

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <div className="auth-brand">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none">
              <path d="M5 19.5 20 7l15 12.5" />
              <path d="M10 17v16h20V17M16 33V22h8v11" />
              <path d="m15 13 5-4 5 4" />
            </svg>
          </div>
          <p className="auth-brand-name">Self-Reliance Plan</p>
        </div>

        <section className="auth-card">
          <p className="eyebrow">Private member access</p>
          <h1>Sign in</h1>
          <p className="intro">
            Enter your invited email address. We&apos;ll send a secure,
            one-time sign-in link.
          </p>

          {linkError && (
            <p className="auth-error auth-message" role="alert">
              {linkError}
            </p>
          )}

          {isConfigured ? (
            <LoginForm nextPath={nextPath} />
          ) : (
            <p className="auth-error auth-message" role="alert">
              Supabase is not set up yet. Add the two Supabase values from
              <code> .env.local</code>, then restart the app.
            </p>
          )}

          <div className="auth-note">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M10 2.2 4 4.7v4.1c0 3.8 2.5 7 6 8.2 3.5-1.2 6-4.4 6-8.2V4.7l-6-2.5Z" />
              <path d="m7.3 10 1.8 1.8 3.7-3.8" />
            </svg>
            <p>
              Invite-only access. Contact your site administrator if you need an
              account.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
