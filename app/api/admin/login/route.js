import {reserveAdminAttempt,json,eventId} from '../../../../lib/server.js';
import {equal} from '../../../../lib/core.js';
import {issueAdminToken,validAdminPin,adminConfig,validEmergencyAccess} from '../../../../lib/admin-auth.js';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function POST(req){
 const config=adminConfig();
 if(config.error)return json({error:config.error,code:'ADMIN_CONFIG'},503);
 let event;try{event=eventId();}catch{return json({error:'EVENT_ID no está configurado correctamente. Conserva el identificador original.',code:'EVENT_CONFIG'},503);}
 let body;try{if(Number(req.headers.get('content-length'))>2048)return json({error:'Solicitud inválida'},400);body=await req.json();}catch{return json({error:'Solicitud inválida'},400);}
 if(!validAdminPin(body?.pin))return json({error:'Ingresa seis números.'},400);
 // Explicit emergency login authenticates with both independent secrets.
 // Normal PIN-only access remains fail-closed when its durable limiter is unavailable.
 if(Object.hasOwn(body,'recovery')){
  if(!validEmergencyAccess(body))return json({error:'Credenciales de respaldo incorrectas o no configuradas.',code:'ADMIN_RECOVERY'},401);
  return json({token:issueAdminToken(config.secret,config.pin,event)});
 }
 try{
  if(!await reserveAdminAttempt())return json({error:'Límite de intentos alcanzado. Reintenta al comenzar una nueva ventana de 5 minutos.',code:'ADMIN_LIMIT'},429);
 }catch(e){console.error('admin_attempt_storage_failed',{type:e?.name||'Error'});return json({error:'Control de intentos no disponible. Usa el acceso de emergencia con PIN y ADMIN_PASSWORD.',code:'ADMIN_STORAGE'},503);}
 if(!equal(config.pin,body.pin))return json({error:'PIN incorrecto.',code:'ADMIN_PIN'},401);
 return json({token:issueAdminToken(config.secret,config.pin,event)});
}
