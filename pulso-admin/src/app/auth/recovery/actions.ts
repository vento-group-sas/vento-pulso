"use server";
import {redirect} from "next/navigation";
import {verifyAuthLink} from "@/lib/supabase/verify-auth-link";
export async function acceptRecovery(form:FormData){
 if(!await verifyAuthLink(form,"recovery"))redirect("/auth/recovery?error=invalid");
 redirect("/auth/password");
}
