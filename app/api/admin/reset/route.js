import {isAdmin,json,resetAttendance} from '../../../../lib/server.js';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function POST(req){try{if(!isAdmin(req))return json({error:'Acceso no autorizado'},401);const body=await req.json();if(body.confirmacion!=='REINICIAR')return json({error:'Escribe REINICIAR para confirmar.'},400);await resetAttendance();return json({ok:true});}catch(e){console.error('reset_error',e?.name);return json({error:'No se pudo reiniciar. Actualiza el panel antes de reintentar.'},503);}}
