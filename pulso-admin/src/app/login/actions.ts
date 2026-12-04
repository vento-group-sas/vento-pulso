"use server";

import { redirect } from "next/navigation";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function signIn(_previous: { message: string }, form: FormData): Promise<{ message: string }> {
  if (!getSupabaseConfig()) return { message: "El acceso no está disponible en este momento." };
  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || !email.trim() || email.length > 320 || typeof password !== "string" || !password || password.length > 1024) {
    return { message: "Revisa el correo y la contraseña." };
  }
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (error) {
      if (error.status === 429) return { message: "Demasiados intentos. Espera antes de volver a intentarlo." };
      return { message: "No pudimos iniciar sesión. Comprueba tus datos o contacta a la administración." };
    }
  } catch {
    return { message: "No fue posible conectar con Vento Pulso. Inténtalo de nuevo." };
  }
  // Server Action redirect reads the cookies written by the local Auth client.
  // The destination remains denied until local membership authorization exists.
  redirect("/");
}
