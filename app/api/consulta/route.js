import {roster,json} from '../../../lib/server.js';
import {tableDirectory} from '../../../lib/table-directory.js';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(req){
 try{
  if(Number(req.headers.get('content-length'))>2048)return json({error:'Solicitud demasiado grande.'},413);
  const b=await req.json();
  if(typeof b?.query!=='string'||b.query.length>120)return json({error:'Búsqueda inválida.'},400);
  if(b.query.trim().length<3)return json({coincidencias:[]});
  const {rows,etag}=await roster();
  if(!etag)return json({error:'La nómina todavía no está cargada.'},503);
  return json({coincidencias:tableDirectory(rows,b.query)});
 }catch(e){console.error('consulta_mesa_error',{type:e?.name});return json({error:'No se pudo consultar la mesa. Reintenta.'},503);}
}
