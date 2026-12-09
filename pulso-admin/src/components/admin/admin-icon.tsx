import type {ActiveSection} from "@/lib/admin/navigation";

export type AdminIconName = ActiveSection|"collapse"|"expand"|"chevron"|"arrow"|"signout"|"products"|"categories"|"collections"|"list"|"image"|"back";

export function AdminIcon({section,size=20}:{section:AdminIconName;size?:number}){
 const paths = {
  overview:<><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/></>,
  orders:<><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/></>,
  availability:<><rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 3h6v3H9zM8 12l2 2 4-4m-6 7h8"/></>,
  loyalty:<><path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M3 12h18"/><path d="M9 8h6m-6 8h6"/></>,
  catalog:<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  products:<><path d="m12 3 9 5v8l-9 5-9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8M7.5 5.5l9 5"/></>,
  categories:<><path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
  collections:<><rect x="3" y="4" width="8" height="16" rx="2"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="6" rx="1.5"/></>,
  list:<><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3" cy="6" r=".8"/><circle cx="3" cy="12" r=".8"/><circle cx="3" cy="18" r=".8"/></>,
  image:<><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 17 5-5 4 4 4-5 5 6"/></>,
  back:<path d="M19 12H5m6-6-6 6 6 6"/>,
  promotions:<><path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4Z"/><path d="m9 15 6-6"/><circle cx="9" cy="9" r=".7"/><circle cx="15" cy="15" r=".7"/></>,
  benefits:<><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13m0-13C5 8 5 2 9 3c2 0 3 5 3 5Zm0 0c7 0 7-6 3-5-2 0-3 5-3 5Z"/></>,
  customers:<><circle cx="9" cy="8" r="3.5"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M16 4.5a3.5 3.5 0 0 1 0 7m3 3a6 6 0 0 1 3 5.5v1"/></>,
  settings:<><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="7"/></>,
  sites:<><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 21v-5h6v5M8 7h2m4 0h2M8 11h2m4 0h2"/></>,
  access:<><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></>,
  collapse:<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m7-11-3 3 3 3"/></>,
  expand:<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m4-11 3 3-3 3"/></>,
  chevron:<path d="m8 10 4 4 4-4"/>,
  arrow:<path d="M5 12h14m-6-6 6 6-6 6"/>,
  signout:<><path d="M10 17l5-5-5-5m-7 5h12m-3-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/></>
 };
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[section]}</svg>;
}
