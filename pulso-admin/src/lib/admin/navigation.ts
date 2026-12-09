// Adapted from Pass Admin: navigation is presentation, not authorization.
// Only routes authorized by the local backend AND implemented in Pulso may be supplied.
export type ActiveSection = "overview"|"customers"|"catalog"|"settings"|"orders"|"availability"|"promotions"|"benefits"|"loyalty"|"access"|"sites";
export type NavEntry = {section:ActiveSection;href:string;label:string;description:string};
export type NavGroup = {title:string;entries:NavEntry[]};

export function adminNavigation(canManage:boolean):NavGroup[]{
 const groups:NavGroup[]=[{title:"",entries:[{section:"overview",href:"/",label:"Inicio",description:"Centro de operaciones."}]}];
 if(canManage)groups.push({title:"Sistema",entries:[{section:"sites",href:"/sites",label:"Sedes",description:"Administra los establecimientos."},{section:"access",href:"/access",label:"Accesos",description:"Consulta las asignaciones de las cuentas internas."}]});
 return groups;
}
