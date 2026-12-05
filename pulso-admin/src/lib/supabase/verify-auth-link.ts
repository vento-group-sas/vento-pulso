import "server-only";
import {createClient} from "./server";
import {getSupabaseConfig} from "./config";
import {readAuthToken} from "./auth-link-contract";

// Same POST token verification as Pass invite acceptance. No GET consumes OTP.
// Existing sessions must be closed before consuming a link for another user.
export async function verifyAuthLink(form:FormData,type:"invite"|"recovery"){
 const token=readAuthToken(form.get("token_hash"),type,type);
 if(!getSupabaseConfig()||!token)return false;
 try{
  const client=await createClient();
  const {data:{user}}=await client.auth.getUser();
  if(user)return false;
  const {data,error}=await client.auth.verifyOtp({token_hash:token,type});
  return !error&&!!data.user&&!!data.session;
 }catch{return false;}
}
