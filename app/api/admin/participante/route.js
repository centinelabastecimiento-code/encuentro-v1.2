import {editPerson,setArchived,isAdmin,json} from '../../../../lib/server.js';import {rowOf,isCode} from '../../../../lib/validation.js';
import {seatErrors} from '../../../../lib/seats.js';
export const runtime='nodejs';
export async function PATCH(req){if(!isAdmin(req))return json({error:'Acceso no autorizado'},401);try{const b=await req.json();if(!isCode(b.codigo))return json({error:'Código inválido'},400);const {codigo,...changes}=rowOf(b,{allowUnassigned:true});await editPerson(codigo,changes);return json({ok:true});}catch(e){return json({error:seatErrors[e?.message]||'No se pudo guardar. Revisa los datos o actualiza y reintenta si hubo cambios simultáneos.'},409);}}

async function changeArchive(req,archive){if(!isAdmin(req))return json({error:'Acceso no autorizado'},401);try{const b=await req.json();if(!isCode(b.codigo)||b.confirmacion!==(archive?'ELIMINAR':'RESTAURAR'))return json({error:'Confirmación requerida'},400);return json(await setArchived(b.codigo,archive));}catch(e){return json({error:seatErrors[e?.message]||({PERSONA_NO_ENCONTRADA:'Participante no encontrada.',PERSONA_DUPLICADA:'Existe otra persona activa con el mismo nombre y empresa.'})[e?.message]||'No se pudo actualizar el estado. Reintenta.'},409);}}
export const DELETE=req=>changeArchive(req,true);
export const POST=req=>changeArchive(req,false);
