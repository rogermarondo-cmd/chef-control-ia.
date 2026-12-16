// Integration module, not yet wired to UI. Pass an initialized Supabase v2 client.
// Never pass a service-role key. Configure exact allowed redirect URLs in Auth.
export const messages = {
 ca:{verify:"Revisa el correu per confirmar el compte.",reset:"Si el compte existeix, rebràs un correu per recuperar la contrasenya.",error:"No s'ha pogut completar l'operació.",login:"Inicia sessió",register:"Crea un compte",forgot:"Has oblidat la contrasenya?",password:"Nova contrasenya"},
 es:{verify:"Revisa tu correo para confirmar la cuenta.",reset:"Si la cuenta existe, recibirás un correo para recuperar la contraseña.",error:"No se ha podido completar la operación.",login:"Iniciar sesión",register:"Crear una cuenta",forgot:"¿Has olvidado la contraseña?",password:"Nueva contraseña"},
 eu:{verify:"Begiratu posta elektronikoa kontua berresteko.",reset:"Kontua existitzen bada, pasahitza berreskuratzeko mezu bat jasoko duzu.",error:"Ezin izan da eragiketa osatu.",login:"Hasi saioa",register:"Sortu kontua",forgot:"Pasahitza ahaztu duzu?",password:"Pasahitz berria"},
 gl:{verify:"Revisa o correo para confirmar a conta.",reset:"Se a conta existe, recibirás un correo para recuperar o contrasinal.",error:"Non se puido completar a operación.",login:"Iniciar sesión",register:"Crear unha conta",forgot:"Esqueciches o contrasinal?",password:"Novo contrasinal"}
};
export function createAuth(client,{confirmUrl,recoveryUrl,language="ca"}){
 const t=messages[language]||messages.ca;
 for(const url of [confirmUrl,recoveryUrl]){
  const parsed=new URL(url);
  if(parsed.protocol!=="https:"||parsed.origin!==location.origin)throw new Error("Invalid redirect");
 }
 const safe=async fn=>{try{return await fn()}catch{return {ok:false,message:t.error}}};
 return {
  register:(email,password)=>safe(async()=>{
   if(typeof password!=="string"||password.length<12)return {ok:false,message:t.error};
   const {error}=await client.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:confirmUrl}});
   return error?{ok:false,message:t.error}:{ok:true,message:t.verify};
  }),
  login:(email,password)=>safe(async()=>{
   const {data,error}=await client.auth.signInWithPassword({email:email.trim(),password});
   if(error||!data.user?.email_confirmed_at){await client.auth.signOut();return {ok:false,message:t.error}}
   return {ok:true};
  }),
  recover:email=>safe(async()=>{
   await client.auth.resetPasswordForEmail(email.trim(),{redirectTo:recoveryUrl});
   return {ok:true,message:t.reset};
  }),
  // Invoke only on a recovery screen after a verified recovery session.
  changePassword:password=>safe(async()=>{
   if(typeof password!=="string"||password.length<12)return {ok:false,message:t.error};
   const {error}=await client.auth.updateUser({password});
   if(error)return {ok:false,message:t.error};
   const {error:logoutError}=await client.auth.signOut({scope:"global"});
   return logoutError?{ok:false,message:t.error}:{ok:true};
  }),
  logout:()=>safe(async()=>{const {error}=await client.auth.signOut();return {ok:!error}})
 };
}
// Deployment prerequisites: email confirmation required, server-side password
// policy, rate limiting, CAPTCHA as appropriate, SMTP and localized templates,
// recovery callback/session validation, CSP and private backend authorization.
// No real credentials or personal information belong in this repository.
