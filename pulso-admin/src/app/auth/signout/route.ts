import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return new NextResponse(null, { status: 403 });
  if (getSupabaseConfig()) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.signOut();
      if (error) return new NextResponse("No se pudo cerrar la sesión. Inténtalo de nuevo.", { status: 503 });
    } catch { return new NextResponse("No se pudo cerrar la sesión. Inténtalo de nuevo.", { status: 503 }); }
  }
  return NextResponse.redirect(new URL("/login", request.url), { status: 303 });
}
