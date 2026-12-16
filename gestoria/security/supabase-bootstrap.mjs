// Browser bootstrap. Inject the official SDK createClient function.
export function initializeSupabase(createClient,config){
 if(typeof createClient!=='function'||!config)throw new Error('SDK and configuration required');
 const url=new URL(config.url);
 if(url.protocol!=='https:'||!/^([a-z0-9]+)\.supabase\.co$/.test(url.hostname)||url.pathname!=='/'||url.search||url.hash||url.username||url.password||url.port)throw new Error('Invalid project URL');
 // Only modern publishable keys accepted; never embed secret or service-role keys.
 if(typeof config.publishableKey!=='string'||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey))throw new Error('Publishable key required');
 return createClient(url.origin,config.publishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
}
// No project URL or key bundled. Configure a separate test project, email confirmation,
// allowed redirects, RLS migrations and recovery handling before enabling registration.
