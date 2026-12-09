export type Site={id:string;name:string;type:string|null;address:string|null;latitude:number|null;longitude:number|null;is_active:boolean;revision:number};
export const isSiteId=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const revision=(v:unknown):v is number=>typeof v==="number"&&Number.isInteger(v)&&v>0&&v<=2147483647;
const nullableText=(v:unknown,max:number)=>v===null||typeof v==="string"&&v.length<=max;
const coordinate=(v:unknown,max:number)=>typeof v==="number"&&Number.isFinite(v)&&Math.abs(v)<=max;
const pair=(lat:unknown,lon:unknown)=>lat===null&&lon===null||coordinate(lat,90)&&coordinate(lon,180);
export function decodeSites(value:unknown):Site[]|null{
 if(!Array.isArray(value))return null;
 const seen=new Set<string>();
 for(const s of value){
  if(!s||!isSiteId(s.id)||seen.has(s.id)||typeof s.name!=="string"||!s.name.trim()||!nullableText(s.type,80)||!nullableText(s.address,300)||!pair(s.latitude,s.longitude)||typeof s.is_active!=="boolean"||!revision(s.revision))return null;
  seen.add(s.id);
 }
 return value;
}
const field=(f:FormData,k:string)=>{const v=f.get(k);return typeof v==="string"?v.trim():null;};
function decimal(v:string|null){return v===""?null:v!==null&&/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(v)?Number(v):NaN;}
export function parseSiteDetails(f:FormData){
 const id=field(f,"site"), request=field(f,"request"), rev=field(f,"revision"), name=field(f,"name"),type=field(f,"type"),address=field(f,"address"),lat=decimal(field(f,"latitude")),lon=decimal(field(f,"longitude"));
 if(!name||name.length>120||type===null||type.length>80||address===null||address.length>300||!pair(lat,lon))return null;
 if(id?(!isSiteId(id)||!revision(Number(rev))||request!==""):(!isSiteId(request)||rev!==""||id!==""))return null;
 return {p_site:id||null,p_expected_revision:id?Number(rev):null,p_request:request||null,p_name:name,p_type:type||null,p_address:address||null,p_latitude:lat,p_longitude:lon};
}
export function parseSiteActivation(f:FormData){
 const id=field(f,"site"), rev=Number(field(f,"revision")),active=field(f,"active");
 return isSiteId(id)&&revision(rev)&&(active==="true"||active==="false")&&field(f,"confirm")==="on"?{p_site:id,p_expected_revision:rev,p_active:active==="true"}:null;
}
