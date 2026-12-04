// Adapted from Pass Admin: navigation is presentation, not authorization.
// Only routes authorized by the local backend AND implemented in Pulso may be supplied.
export type ActiveSection = "overview"|"customers"|"catalog"|"settings"|"orders"|"availability"|"promotions"|"benefits"|"loyalty"|"access";
export type NavEntry = {section:ActiveSection;href:string;label:string;description:string};
export type NavGroup = {title:string;entries:NavEntry[]};
