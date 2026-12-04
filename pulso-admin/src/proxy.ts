import { getSupabaseConfig, authCookieName } from "@/lib/supabase/config";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js 16 Proxy: renueva las cookies de Auth y las entrega a
 * los componentes de servidor antes de cualquier consulta protegida.
 *
 * Solo usa la clave publicable configurada explícitamente para Pulso.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const config = getSupabaseConfig();
  if (!config) return response;
  const { url, key } = config;
  const supabase = createServerClient(
    url,
    key,
    {
      cookieOptions: { name: authCookieName },
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );

          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Valida las reclamaciones y renueva el token si es necesario.
  // La sesión no concede acceso administrativo. La autorización local
  // se conectará en el siguiente incremento de identidad.
  try { await supabase.auth.getClaims(); } catch { /* Home verifies identity and remains closed. */ }
  response.headers.set("Cache-Control", "private, no-store");

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
