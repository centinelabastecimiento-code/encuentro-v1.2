import {reserveAdminAttempt,json,eventId} from '../../../../lib/server.js';
import {equal} from '../../../../lib/core.js';
import {issueAdminToken,validAdminPin,adminConfig} from '../../../../lib/admin-auth.js';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function POST(req){
 const config=adminConfig();
 if(config.error)return json({error:config.error,code:'ADMIN_CONFIG'},503);
 let event;try{event=eventId();}catch{return json({error:'EVENT_ID no está configurado correctamente. Conserva el identificador original.',code:'EVENT_CONFIG'},503);}
 let body;try{if(Number(req.headers.get('content-length'))>2048)return json({error:'Solicitud inválida'},400);body=await req.json();}catch{return json({error:'Solicitud inválida'},400);}
 if(!validAdminPin(body?.pin))return json({error:'Ingresa seis números.'},400);
 try{
  if(!await reserveAdminAttempt())return json({error:'Límite de intentos alcanzado. Reintenta al comenzar una nueva ventana de 5 minutos.',code:'ADMIN_LIMIT'},429);
 }catch(e){console.error('admin_attempt_storage_failed',{type:e?.name||'Error'});return json({error:'No se pudo acceder al control de intentos en Blob privado. No es un error del PIN. Revisa la conexión del almacenamiento en Vercel.',code:'ADMIN_STORAGE'},503);}
 if(!equal(config.pin,body.pin))return json({error:'PIN incorrecto.',code:'ADMIN_PIN'},401);
 return json({token:issueAdminToken(config.secret,config.pin,event)});
}
