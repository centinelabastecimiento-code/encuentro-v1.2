import {reserveAdminAttempt,json,eventId} from '../../../../lib/server.js';
import {equal} from '../../../../lib/core.js';
import {issueAdminToken,validAdminPin} from '../../../../lib/admin-auth.js';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function POST(req){
 const pin=process.env.ADMIN_PIN,secret=process.env.ADMIN_PASSWORD;
 if(!validAdminPin(pin)||!secret||secret.length<24)return json({error:'Acceso administrador no configurado. Revisa ADMIN_PIN y ADMIN_PASSWORD en Vercel.'},503);
 let body;try{if(Number(req.headers.get('content-length'))>2048)return json({error:'Solicitud inválida'},400);body=await req.json();}catch{return json({error:'Solicitud inválida'},400);}
 if(!validAdminPin(body?.pin))return json({error:'Ingresa seis números.'},400);
 try{
  if(!await reserveAdminAttempt())return json({error:'Límite de intentos alcanzado. Reintenta al comenzar una nueva ventana de 5 minutos.'},429);
  if(!equal(pin,body.pin))return json({error:'PIN incorrecto.'},401);
  return json({token:issueAdminToken(secret,pin,eventId())});
 }catch{return json({error:'No se pudo verificar el acceso. Reintenta más tarde.'},503);}
}
