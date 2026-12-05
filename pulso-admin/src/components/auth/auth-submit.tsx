"use client";
import {useFormStatus} from "react-dom";
import {AdminIcon} from "@/components/admin/admin-icon";
export function AuthSubmit({label,pendingLabel="Procesando…",disabled=false}:{label:string;pendingLabel?:string;disabled?:boolean}){
 const {pending}=useFormStatus();
 return <button className="vento-button pulso-auth-submit w-full" type="submit" disabled={pending||disabled}>{pending?pendingLabel:label}<AdminIcon section="arrow" size={18}/></button>;
}
