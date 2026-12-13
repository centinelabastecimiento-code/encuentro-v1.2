import {roster,arrivals,isAdmin,json,eventId} from '../../../lib/server.js';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(req){if(!isAdmin(req))return json({error:'Acceso no autorizado'},401);try{const [{rows},logs]=await Promise.all([roster(),arrivals()]);return json({evento:eventId(),participantes:rows.map(({clave,...p})=>({...p,fecha_hora:logs.get(p.codigo)||null}))});}catch{return json({error:'No se pudo leer el almacenamiento. Verifica la configuración privada.'},503);}}
