// Dependency-injected Supabase client; no keys or credentials stored here.
export function createAuthAdapter(client,origin){
 const url=new URL(origin);
 if(url.protocol!=='https:'||url.origin!==origin)throw new Error('HTTPS origin required');
 const callback=origin+'/gestoria/auth-callback.html';
 const emailValue=email=>{if(typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email.trim())||email.length>254)throw new Error('Invalid email');return email.trim();};
 const passwordValue=password=>{if(typeof password!=='string'||password.length<12||password.length>128)throw new Error('Password length must be 12–128');return password;};
 return {
 async register(email,password){const {error}=await client.auth.signUp({email:emailValue(email),password:passwordValue(password),options:{emailRedirectTo:callback}});if(error)throw new Error('Registration unavailable');return {message:'Check your email'};},
 async login(email,password){const {data,error}=await client.auth.signInWithPassword({email:emailValue(email),password});if(error||!data?.user?.email_confirmed_at){await client.auth.signOut();throw new Error('Unable to sign in');}return data.user.id;},
 async reset(email){await client.auth.resetPasswordForEmail(emailValue(email),{redirectTo:callback});return {message:'If the account exists, check your email'};},
 async logout(){const {error}=await client.auth.signOut();if(error)throw new Error('Sign out failed');}
 };
}
// Callback, recovery session verification, rate limiting, MFA and provider configuration remain required.
