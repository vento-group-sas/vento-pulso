import { getSupabaseConfig, authCookieName } from "@/lib/supabase/config";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  const config = getSupabaseConfig();
  if (!config) throw new Error("Pulso Auth no configurado");
  const { url, key } = config;
  return createServerClient(
    url,
    key,
    {
      cookieOptions: { name: authCookieName },
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components cannot always write cookies.
            // The proxy refreshes the session when required.
          }
        },
      },
    },
  );
}
