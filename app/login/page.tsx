import type { Metadata } from "next";
import { safeRedirectPath } from "@/lib/redirects";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Sign in | Self-Reliance Plan",
};

type LoginPageProps = {
  searchParams: Promise<{
    next?: string | string[];
    link?: string | string[];
    error_code?: string | string[];
    error_description?: string | string[];
  }>;
};

function pick(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function linkMessage(
  link: string | undefined,
  errorCode: string | undefined,
  errorDescription: string | undefined,
) {
  if (link === "expired" || errorCode === "otp_expired") {
    return "That sign-in link has expired or was already used. Please request a new one.";
  }
  if (link === "invalid") {
    return "That sign-in link is invalid. Please request a new one.";
  }
  if (errorCode === "access_denied") {
    return "Sign-in link was denied. Please request a new link.";
  }
  if (errorDescription) {
    return errorDescription.replace(/\+/g, " ");
  }
  return null;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const parameters = await searchParams;
  const nextPath = safeRedirectPath(pick(parameters.next));
  const isConfigured = isSupabaseConfigured();
  const linkError = linkMessage(
    pick(parameters.link),
    pick(parameters.error_code),
    pick(parameters.error_description),
  );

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
            Enter your username and password to access your plan.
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
            <p>Private access. Contact your administrator for an account.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
