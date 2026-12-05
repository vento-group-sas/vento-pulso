"use server";
import {redirect} from "next/navigation";
import {verifyAuthLink} from "@/lib/supabase/verify-auth-link";
export async function acceptInvitation(form:FormData){
 if(!await verifyAuthLink(form,"invite"))redirect("/auth/accept-invite?error=invalid");
 redirect("/auth/password");
}
