import {roster,checkIn,arrivalStatus,json,eventId,addExtra} from '../../../lib/server.js';
import {seatAvailability,seatErrors} from '../../../lib/seats.js';
import {publicPerson} from '../../../lib/core.js';
import {findPeople,selectionToken,verifySelection} from '../../../lib/acreditacion.js';
function occupancy(rows,p){const t=seatAvailability(rows).find(t=>t.mesa===Number(p.mesa));return t&&t.capacidad!==null?{asignadas:t.asignadas,capacidad:t.capacidad,libres:t.libres,protocolar:t.protocolar}:null;}
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function POST(req){
 try{
  if(Number(req.headers.get('content-length'))>12288)return json({error:'Solicitud demasiado grande.'},413);
  const b=await req.json();
  const secret=process.env.DATA_SECRET,event=eventId();
  if(b.accion==='mesas'){
   const {rows,etag}=await roster();if(!etag)return json({error:'Primero debe cargarse la nómina.'},503);
   return json({mesas:seatAvailability(rows).filter(t=>t.capacidad!==null&&!t.protocolar).map(({mesa,capacidad,asignadas,libres,exceso})=>({mesa,capacidad,asignadas,libres,exceso}))});
  }
  if(b.accion==='buscar'){
   if((typeof b.nombre!=='string'||b.nombre.trim().length<3) && (typeof b.empresa!=='string'||b.empresa.trim().length<2)) return json({coincidencias:[]});
   const {rows,etag}=await roster();if(!etag)return json({error:'La nómina todavía no está cargada.'},503);
   const found=findPeople(rows,b.nombre,b.empresa);
   return json({coincidencias:found.map(p=>({codigo:p.codigo,nombre:p.nombre,empresa:p.empresa,mesa:p.mesa,seleccion:selectionToken(p.codigo,secret,event)}))});
  }
  if(b.accion==='confirmar'||b.accion==='estado'){
   const code=verifySelection(b.seleccion,secret,event);if(!code)return json({error:'La búsqueda caducó. Vuelve a seleccionar a la participante.'},400);
   const {rows}=await roster();const p=rows.find(x=>x.codigo===code);if(!p)return json({error:'Participante no encontrada.'},404);
   const result=b.accion==='estado'?await arrivalStatus(code):await checkIn(code);
   return json({participante:{...publicPerson(p,result.fecha_hora),ocupacion:occupancy(rows,p),ya_registrada:result.ya_registrada,estado:result.ya_registrada?'YA REGISTRADA':'APROBADA'}});
  }
  if(b.accion==='agregar'){
   const p=await addExtra(b,{allowSeat:true});const result=await checkIn(p.codigo);let ocupacion=null;try{ocupacion=occupancy((await roster()).rows,p);}catch{}return json({participante:{...publicPerson(p,result.fecha_hora),ocupacion,ya_registrada:result.ya_registrada,estado:result.ya_registrada?'YA REGISTRADA':'INSCRITA'}});
  }
  return json({error:'Acción inválida.'},400);
 }catch(e){console.error('registro_error',{code:['CICLO_CAMBIO','ALTA_ESCRITURA','ALTA_LECTURA'].includes(e?.message)?e.message:'OPERACION_FALLIDA',type:e?.name,causeType:e?.cause?.name});const messages={...seatErrors,PARTICIPANTE_ARCHIVADA:'Participante retirada de la nómina. Consulta a Administración para restaurarla.',ALTA_LECTURA:'No se pudo verificar el alta en Blob privado (ALTA_LECTURA). Revisa la nómina antes de reintentar.',ALTA_ESCRITURA:"No se pudo crear el registro adicional en Blob privado (ALTA_ESCRITURA). Consulta los logs de Vercel.",CICLO_CAMBIO:'Se reinició la asistencia. Vuelve a buscar y confirma nuevamente.',DATOS_INVALIDOS:'Revisa nombre completo y empresa.',SIN_NOMINA:'Primero debe cargarse la nómina desde administración.',CUPO_MAXIMO:'Capacidad de registro alcanzada. Consulta al equipo.',CONFLICTO:'Hay varias altas simultáneas. Reintenta en unos segundos.'};return json({error:messages[e?.message]||'No se pudo guardar o consultar. Reintenta; si persiste, consulta a acreditación.'},e?.message==='DATOS_INVALIDOS'?400:e?.message==='MESA_LLENA'||e?.message==='MESA_NO_CONFIGURADA'||e?.message==='MESA_PROTOCOLAR'?409:503);}
}
