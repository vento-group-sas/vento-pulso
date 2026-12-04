import Link from "next/link";
import {AdminIcon,type AdminIconName} from "./admin-icon";

// Reuse the approved home card style across navigation hubs.
export function NavigationCard({href,title,description,icon,heading="h3"}:{href:string;title:string;description:string;icon:AdminIconName;heading?:"h2"|"h3"}){
 const Heading=heading;
 return <Link href={href} className="vento-card admin-home-card">
  <div className="admin-home-card-top"><span className="admin-home-icon"><AdminIcon section={icon} size={23}/></span><span className="admin-home-arrow"><AdminIcon section="arrow" size={17}/></span></div>
  <Heading className="admin-home-card-title">{title}</Heading><p>{description}</p>
 </Link>;
}
