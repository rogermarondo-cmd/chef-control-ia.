import {createServer} from 'node:http';
import {verifiedUser} from './session.mjs';
import {membershipRole} from './membership.mjs';
const config={url:process.env.SUPABASE_URL,publishableKey:process.env.SUPABASE_PUBLISHABLE_KEY};
const origin=process.env.GESTORIA_ALLOWED_ORIGIN;
if(!config.url||!config.publishableKey||!origin) throw Error('Missing staging configuration');
if(process.env.GESTORIA_ENV!=='staging') throw Error('Staging only');
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Vary','Origin');
 const send=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(body));};
 if(req.headers.origin && req.headers.origin!==origin) return send(403,{error:'forbidden'});
 if(req.headers.origin===origin) res.setHeader('Access-Control-Allow-Origin',origin);
 if(req.method==='OPTIONS'){res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Authorization');res.writeHead(204);return res.end();}
 try{
 const u=new URL(req.url,'http://localhost');
 if(req.method!=='GET') return send(405,{error:'method_not_allowed'});
 if(u.pathname==='/health') return send(200,{status:'running',environment:'staging'});
 if(u.pathname!=='/api/membership') return send(404,{error:'not_found'});
 const user=await verifiedUser(req.headers.authorization,config);
 if(!user) return send(401,{error:'unauthorized'});
 const role=await membershipRole(user,u.searchParams.get('organization'),req.headers.authorization,config);
 if(!role) return send(403,{error:'forbidden'});
 return send(200,{role});
 }catch{return send(503,{error:'service_unavailable'});}
});
server.requestTimeout=10000;
server.headersTimeout=8000;
server.listen(Number(process.env.PORT||3000),'0.0.0.0');
