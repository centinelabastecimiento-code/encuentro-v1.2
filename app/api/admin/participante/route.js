import {editPerson,isAdmin,json} from '../../../../lib/server.js';import {rowOf,isCode} from '../../../../lib/validation.js';
export const runtime='nodejs';
export async function PATCH(req){if(!isAdmin(req))return json({error:'Acceso no autorizado'},401);try{const b=await req.json();if(!isCode(b.codigo))return json({error:'Código inválido'},400);const {codigo,...changes}=rowOf(b);await editPerson(codigo,changes);return json({ok:true});}catch{return json({error:'No se pudo guardar. Revisa los datos o actualiza y reintenta si hubo cambios simultáneos.'},409);}}
