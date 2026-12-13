import {importRoster,isAdmin,json,eventId} from '../../../../lib/server.js';import {demoRows} from '../../../../lib/nomina-demo.js';
export const runtime='nodejs';
export async function POST(req){if(!isAdmin(req))return json({error:'Acceso no autorizado'},401);try{if(!eventId().endsWith('-prueba'))return json({error:'Solo disponible en eventos terminados en -prueba'},400);return json({creados:await importRoster(demoRows)});}catch{return json({error:'No se pudo cargar la demo; comprueba que el evento esté vacío.'},400);}}
