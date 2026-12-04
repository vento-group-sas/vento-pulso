"use client";

import Image from "next/image";
import Link from "next/link";
import {useEffect,useState,type ReactNode} from "react";
import type {ActiveSection,NavGroup} from "@/lib/admin/navigation";
import {AdminIcon} from "./admin-icon";
export type {ActiveSection} from "@/lib/admin/navigation";

// The caller supplies verified local capabilities and only implemented destinations.
// Do not mount this shell until local authentication and authorization are connected.
export function AdminShell({activeSection,userEmail,canManage,navigation,siteName,homeHref="/",children}:{activeSection:ActiveSection;userEmail:string;canManage:boolean;navigation:NavGroup[];siteName?:string;homeHref?:string;children:ReactNode}) {
 const [collapsed,setCollapsed]=useState(false);
 useEffect(()=>{try{setCollapsed(localStorage.getItem("pulso-admin-sidebar")==="collapsed");}catch{}},[]);
 function toggleSidebar(){
  const next=!collapsed;setCollapsed(next);
  try{localStorage.setItem("pulso-admin-sidebar",next?"collapsed":"expanded");}catch{}
 }
 return <div className="admin-layout" data-sidebar={collapsed?"collapsed":"expanded"}>
   <a href="#main-content" className="admin-skip-link">Ir al contenido</a>
   <aside className="admin-sidebar">
     <div className="admin-identity">
       <Link href={homeHref} aria-label="Vento Pulso · Inicio" className="admin-brand-link">
         <Image src="/pulso.svg" priority alt="Vento Pulso" width={65} height={53} className="vento-logo vento-logo--small"/>
         <div className="admin-brand-copy"><p className="admin-brand-name">Vento Pulso</p><p className="admin-brand-subtitle">Centro de operaciones</p></div>
       </Link>
       <button type="button" className="admin-sidebar-toggle" aria-label={collapsed?"Expandir menú":"Contraer menú"} title={collapsed?"Expandir menú":"Contraer menú"} aria-expanded={!collapsed} aria-controls="admin-navigation" onClick={toggleSidebar}><AdminIcon section={collapsed?"expand":"collapse"} size={18}/></button>
     </div>
     {siteName&&<div className="admin-workspace-site rounded-lg border border-neutral-200 px-3 py-2 mt-3" title={siteName}><p className="text-xs text-neutral-500">Sede de trabajo</p><p className="truncate text-sm font-semibold">{siteName}</p></div>}
     <nav id="admin-navigation" className="admin-nav" aria-label="Navegación principal">
       {navigation.map(group=><div className="admin-nav-group" key={group.title||"home"}>
         {group.title&&<p className="admin-nav-label">{group.title}</p>}
         {group.entries.map(entry=><Link key={entry.section} href={entry.href} aria-current={activeSection===entry.section?"page":undefined} aria-label={entry.label} title={entry.label} className="admin-nav-link"><AdminIcon section={entry.section} size={19}/><span>{entry.label}</span></Link>)}
       </div>)}
     </nav>
     <div className="admin-account">
       <details className="admin-account-menu">
         <summary className="admin-account-trigger" aria-label="Mi cuenta y cierre de sesión">
           <span className="admin-avatar" aria-hidden="true">{(userEmail?.trim().charAt(0)||"P").toUpperCase()}</span>
           <span className="admin-account-copy"><span className="block text-sm font-semibold">Mi cuenta</span><span className="block text-xs text-neutral-500">{canManage?"Administración":"Acceso interno"}</span></span>
           <span className="admin-account-chevron"><AdminIcon section="chevron" size={16}/></span>
         </summary>
         <div className="admin-account-popover">
           <p className="text-xs font-semibold break-all">{userEmail||"Mi cuenta"}</p>
           <p className="mt-1 text-xs text-neutral-500">{canManage?"Gestión administrativa":"Acceso interno"}</p>
           <form action="/auth/signout" method="post" className="mt-3 border-t border-neutral-200 pt-2"><button className="admin-signout" type="submit"><AdminIcon section="signout" size={17}/>Cerrar sesión</button></form>
         </div>
       </details>
     </div>
   </aside>
   <main id="main-content" className="admin-main" tabIndex={-1}>
     <div className="admin-content">{children}
       <footer className="admin-footer"><span>Vento Group / Pulso</span><span>Centro de operaciones</span></footer>
     </div>
   </main>
 </div>;
}
