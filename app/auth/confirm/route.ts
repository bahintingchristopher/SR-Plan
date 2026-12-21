import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeRedirectPath } from "@/lib/redirects";
import { createClient } from "@/lib/supabase/server";

const emailLinkTypes: EmailOtpType[] = [
  "email",
  "invite",
  "magiclink",
  "recovery",
  "signup",
  "email_change",
];

function isEmailLinkType(value: string): value is EmailOtpType {
  return emailLinkTypes.includes(value as EmailOtpType);
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const emailLinkType = url.searchParams.get("type");
  const code = url.searchParams.get("code");
  const nextPath = safeRedirectPath(url.searchParams.get("next"));
  const supabase = await createClient();

  if (tokenHash && emailLinkType && isEmailLinkType(emailLinkType)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: emailLinkType,
    });

    if (error) {
      return NextResponse.redirect(new URL("/login?link=expired", url.origin));
    }
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return NextResponse.redirect(new URL("/login?link=expired", url.origin));
    }
  } else {
    return NextResponse.redirect(new URL("/login?link=invalid", url.origin));
  }

  return NextResponse.redirect(new URL(nextPath, url.origin));
}
