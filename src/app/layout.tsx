import type { Metadata } from "next";
import { Geist_Mono, Onest } from "next/font/google";

import AuthProvider from "./providers/auth-provider";
import "./globals.css";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import ThemeProvider from "@/components/theme/theme-provider";
import { Toaster } from "@/components/ui/sonner";

// The app's font, for both admins and the team. "latin-ext" has the Polish
// letters; Cyrillic is loaded when a page needs it.
const appFont = Onest({
  variable: "--font-app",
  subsets: ["latin", "latin-ext"],
});
const monoFont = Geist_Mono({
  variable: "--font-app-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CRM System - Professional Lead Management",
  description:
    "A professional CRM system for managing leads and team collaboration",
};

const RootLayout = async ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  let initialRole: "admin" | "team" | null = null;
  let workspaceEmailId: string | null = null;

  if (userError) {
    const isMissingSession =
      typeof userError.message === "string" &&
      userError.message.includes("Auth session missing");

    if (isMissingSession) {
      console.debug("[layout] no active auth session");
    } else {
      console.error("[layout] failed to verify auth user", userError);
    }
  }

  if (user) {
    try {
      const supabaseAdmin = getSupabaseAdminClient();
      const { data: profile } = await supabaseAdmin
        .from("profiles")
        .select("role, workspace_email_id")
        .eq("id", user.id)
        .maybeSingle();

      initialRole = (profile?.role as "admin" | "team" | null) ?? null;
      workspaceEmailId = profile?.workspace_email_id ?? null;
    } catch (error) {
      console.error("[layout] failed to fetch profile role", error);
    }
  }

  const initialUser = user ? { id: user.id, email: user.email ?? null } : null;

  return (
    <html
      lang="en"
      className={`${appFont.variable} ${monoFont.variable}`}
      // next-themes sets the theme class before React loads
      suppressHydrationWarning
    >
      <body>
        <AuthProvider
          initialUser={initialUser}
          initialRole={initialRole}
          initialWorkspaceEmailId={workspaceEmailId}
        >
          <ThemeProvider>
            {children}
            <Toaster richColors position="top-right" />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
};

export default RootLayout;
