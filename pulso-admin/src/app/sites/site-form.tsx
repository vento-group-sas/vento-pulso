"use client";
import {useActionState,useState} from "react";
import {saveSite} from "./actions";
import type {Site} from "@/lib/admin/site-contract";
export function SiteForm({site,request,activation=false}:{site?:Site;request?:string;activation?:boolean}){
 const [state,action,pending]=useActionState(saveSite,{error:""});
 const [fields,setFields]=useState({name:site?.name??"",type:site?.type??"",address:site?.address??"",latitude:String(site?.latitude??""),longitude:String(site?.longitude??"")});
 const [confirm,setConfirm]=useState(false);
 return <form action={action} className="space-y-5">
 <input type="hidden" name="site" value={site?.id??""}/><input type="hidden" name="revision" value={site?.revision??""}/><input type="hidden" name="request" value={request??""}/>
 {activation&&site?<><input type="hidden" name="operation" value="activation"/><input type="hidden" name="active" value={String(!site.is_active)}/>
 <p className="text-sm leading-6 text-neutral-600">{site.is_active?"La sede dejará de estar disponible para asignar accesos. Primero deben desactivarse sus asignaciones activas.":"La sede estará disponible para nuevas asignaciones de acceso."}</p>
 <label className="flex min-h-12 items-center gap-3 text-sm"><input type="checkbox" name="confirm" checked={confirm} onChange={e=>setConfirm(e.target.checked)} required/>Confirmo el cambio de estado de {site.name}.</label></>:<>
 <div className="grid gap-4 sm:grid-cols-2">
 {([["name","Nombre de la sede",120],["type","Tipo de sede (opcional)",80],["address","Dirección (opcional)",300],["latitude","Latitud (opcional)",0],["longitude","Longitud (opcional)",0]] as const).map(([key,label,max])=><label key={key} className={key==="address"?"sm:col-span-2 text-sm":"text-sm"}>{label}<input className="vento-input mt-2 min-h-12" name={key} value={fields[key]} onChange={e=>setFields(old=>({...old,[key]:e.target.value}))} required={key==="name"} maxLength={max||32} inputMode={max?"text":"decimal"} /></label>)}
 </div><p className="text-xs leading-5 text-neutral-500">Las coordenadas son opcionales. Si las ingresas, completa ambos campos usando punto decimal. {!site&&"La sede se crea inactiva para que puedas revisarla antes de habilitarla."}</p></>}
 {state.error&&<p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{state.error}</p>}
 <button className="vento-button min-h-12" disabled={pending||(activation&&!confirm)} type="submit">{pending?"Guardando…":activation?(site?.is_active?"Desactivar sede":"Activar sede"):"Guardar sede"}</button>
 </form>;
}
