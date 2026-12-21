import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";
import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config";
import { safeRedirectPath } from "@/lib/redirects";

type CookieToSet = {
  name: string;
  value: string;
  options?: CookieOptions;
};

function withSupabaseCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
  return to;
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    return response;
  }

  const { url, key } = getSupabaseConfig();

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: CookieToSet[],
        headers?: Record<string, string> | Headers
      ) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });

        if (headers) {
          const entries =
            headers instanceof Headers
              ? Array.from(headers.entries())
              : Object.entries(headers);

          entries.forEach(([name, value]) => {
            if (typeof value === "string") {
              response.headers.set(name, value);
            }
          });
        }
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  if (error && error.name !== "AuthSessionMissingError") {
    throw error;
  }

  const { pathname, search } = request.nextUrl;
  const isSignedIn = Boolean(data?.claims);
  const isLoginRoute = pathname === "/login";
  const isAuthRoute = pathname.startsWith("/auth");

  if (!isSignedIn && !isLoginRoute && !isAuthRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return withSupabaseCookies(response, NextResponse.redirect(loginUrl));
  }

  if (isSignedIn && isLoginRoute) {
    const nextPath = safeRedirectPath(request.nextUrl.searchParams.get("next"));
    const destination = request.nextUrl.clone();
    destination.pathname = nextPath;
    destination.search = "";
    return withSupabaseCookies(response, NextResponse.redirect(destination));
  }

  return response;
}
