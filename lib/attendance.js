import {randomUUID} from 'node:crypto';
import {isCode} from './validation.js';
// Mantiene las asistencias V6 en su ruta original. Cada reset abre otra generación.
export function createAttendance({get,put,list,readOptions,writeOptions,listOptions,eventId}){
 const root=()=>`ceneventos/${eventId()}/`;
 const pointer=()=>root()+'control/ciclo-asistencia.json';
 function prefix(cycle){return root()+(cycle==='original'?'asistencias/':`ciclos/${cycle}/asistencias/`);}
 async function current(){const r=await get(pointer(),readOptions());if(!r)return {id:'original',etag:null};if(r.statusCode!==200||!r.stream||!r.blob.etag)throw Error('CICLO_LECTURA');const data=JSON.parse(await new Response(r.stream).text());if(!/^[a-f0-9-]{36}$/.test(data.id))throw Error('CICLO_INVALIDO');return {id:data.id,etag:r.blob.etag};}
 async function arrival(code,cycle){if(!isCode(code))throw Error('CODIGO_INVALIDO');const r=await get(prefix(cycle)+code+'.json',readOptions());if(!r)return null;if(r.statusCode!==200)throw Error('ASISTENCIA_LECTURA');await r.stream?.cancel();return new Date(r.blob.uploadedAt).toISOString();}
 async function status(code){const {id}=await current();const fecha_hora=await arrival(code,id);return {fecha_hora,ya_registrada:!!fecha_hora};}
 async function checkIn(code){if(!isCode(code))throw Error('CODIGO_INVALIDO');const {id}=await current();let fecha_hora,ya_registrada=false;try{await put(prefix(id)+code+'.json','{}',writeOptions());}catch(e){fecha_hora=await arrival(code,id);if(!fecha_hora)throw e;ya_registrada=true;}if(!fecha_hora)fecha_hora=await arrival(code,id);if(!fecha_hora)throw Error('ASISTENCIA_NO_VERIFICADA');if((await current()).id!==id)throw Error('CICLO_CAMBIO');return {fecha_hora,ya_registrada};}
 async function arrivals(){const {id}=await current();const base=prefix(id);const result=new Map();let cursor;do{const r=await list({...listOptions(),prefix:base,limit:1000,cursor});for(const b of r.blobs){const c=b.pathname.slice(base.length).replace(/\.json$/,'');if(isCode(c))result.set(c,new Date(b.uploadedAt).toISOString());}cursor=r.hasMore?r.cursor:undefined;if(r.hasMore&&!cursor)throw Error('Listado incompleto');}while(cursor);if((await current()).id!==id)throw Error('CICLO_CAMBIO');return result;}
 async function reset(){const old=await current();const id=randomUUID();await put(pointer(),JSON.stringify({id,previous:old.id,resetAt:new Date().toISOString()}),old.etag?{...writeOptions(),allowOverwrite:true,ifMatch:old.etag}:writeOptions());return {id,previous:old.id};}
 return {status,checkIn,arrivals,reset};
}
