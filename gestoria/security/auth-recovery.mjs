// Requires a configured Supabase PKCE client and trusted recovery context.
// Never infer recovery authorization from URL parameters alone.
export async function exchangeCallback(client,location,expectedOrigin){
 const url=new URL(location);
 if(url.origin!==expectedOrigin||url.pathname!=='/gestoria/auth-callback.html')throw new Error('Invalid callback');
 const codes=url.searchParams.getAll('code');
 if(codes.length!==1||!codes[0]||url.searchParams.has('error'))throw new Error('Invalid or expired link');
 const {data,error}=await client.auth.exchangeCodeForSession(codes[0]);
 if(error||!data?.session||!data?.user?.email_confirmed_at)throw new Error('Unable to verify account');
 return {userId:data.user.id};
}
export async function changeRecoveredPassword(client,password,confirm,verifyRecoveryContext){
 if(typeof password!=='string'||password.length<12||password.length>128||password!==confirm)throw new Error('Invalid password or confirmation');
 if(typeof verifyRecoveryContext!=='function'||await verifyRecoveryContext()!==true)throw new Error('Recovery authorization required');
 const {data,error}=await client.auth.getUser();
 if(error||!data?.user?.email_confirmed_at)throw new Error('Verified session required');
 const result=await client.auth.updateUser({password});
 if(result.error)throw new Error('Password update failed');
 const logout=await client.auth.signOut({scope:'global'});
 return {updated:true,sessionsRevoked:!logout.error};
}
// The trusted recovery verifier and callback page must be implemented before enabling this adapter.
// Remove callback query from browser history after exchange; never log codes or passwords.
