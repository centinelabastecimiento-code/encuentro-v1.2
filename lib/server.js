import 'server-only';
import {get,put,list,del} from '@vercel/blob';
import {assertSeat,seatAvailability} from './seats.js';
import {validateImport,planImport,applyOverrides,combineOverrides,activeRows,archivePerson,restorePerson} from './roster-updates.js';
import {createSeatLock} from './seat-lock.js';
import {seal,unseal,makeRoster} from './core.js';
import {createFileAddExtra} from './extra-files.js';
import {personKey,extraPerson} from './acreditacion.js';
import {createAttendance} from './attendance.js';
import {verifyAdminToken} from './admin-auth.js';
export function eventId(){const e=process.env.EVENT_ID;if(!e||!/^[-a-zA-Z0-9_]{1,80}$/.test(e))throw Error('EVENT_ID inválido');return e;}
const path=()=>`ceneventos/${eventId()}/nomina.json`;
export const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export function isAdmin(req){const auth=req.headers.get('authorization')||'';return auth.startsWith('Bearer ')&&verifyAdminToken(auth.slice(7),process.env.ADMIN_PASSWORD,process.env.ADMIN_PIN,eventId());}
// Use OIDC automatically when the project is connected to a store. Legacy token only when no store ID exists.
const authOptions=()=>process.env.BLOB_STORE_ID?{storeId:process.env.BLOB_STORE_ID}:process.env.BLOB_READ_WRITE_TOKEN?{token:process.env.BLOB_READ_WRITE_TOKEN}:{};
const opts=()=>({access:'private',...authOptions(),useCache:false});
const putOpts=()=>({access:'private',...authOptions(),addRandomSuffix:false,allowOverwrite:false,contentType:'application/json'});
const extraPrefix=()=>`ceneventos/${eventId()}/altas-v1/`;
const extraPath=code=>extraPrefix()+code+'.json';
async function readEncrypted(p){const r=await get(p,opts());if(!r)return null;if(r.statusCode!==200||!r.stream||!r.blob.etag)throw Error('Lectura privada fallida');return {data:unseal(await new Response(r.stream).text(),process.env.DATA_SECRET,eventId()),etag:r.blob.etag};}
async function baseRoster(){const r=await readEncrypted(path());return r?{rows:r.data,etag:r.etag}:{rows:[],etag:null};}
async function readExtra(code){const r=await readEncrypted(extraPath(code));if(!r)return null;if(r.data?.codigo!==code)throw Error('ALTA_INVALIDA');return {person:r.data,etag:r.etag};}
async function extraCodes(){const result=[];let cursor;do{const r=await list({...authOptions(),prefix:extraPrefix(),limit:1000,cursor});for(const b of r.blobs){const code=b.pathname.slice(extraPrefix().length).replace(/\.json$/,'');if(/^CEN[5-9]\d{8}$/.test(code))result.push(code);}cursor=r.hasMore?r.cursor:undefined;if(r.hasMore&&!cursor)throw Error('Listado incompleto');}while(cursor);return [...new Set(result)];}
// Cada actualización es un snapshot cifrado de las modificaciones acumuladas. No se sobreescribe nomina.json.
const updatesPrefix=()=>`ceneventos/${eventId()}/nomina-actualizaciones-v1/`;
async function latestUpdates(){
 let cursor,latest=null;const prefix=updatesPrefix();
 do{const r=await list({...authOptions(),prefix,limit:1000,cursor});for(const b of r.blobs){const n=b.pathname.slice(prefix.length);if(/^\d{12}\.json$/.test(n)&&(!latest||b.pathname>latest))latest=b.pathname;}cursor=r.hasMore?r.cursor:undefined;if(r.hasMore&&!cursor)throw Error('Listado incompleto');}while(cursor);
 if(!latest)return {sequence:0,overrides:[]};
 const r=await readEncrypted(latest);const sequence=Number(latest.slice(prefix.length,-5));if(!r||r.data.sequence!==sequence||!Array.isArray(r.data.overrides))throw Error('ACTUALIZACION_LECTURA');
 return r.data;
}
async function appendUpdates(previous,changes){if(!changes.length)return;const sequence=previous.sequence+1;const dest=updatesPrefix()+String(sequence).padStart(12,'0')+'.json';await put(dest,seal({sequence,overrides:combineOverrides(previous.overrides,changes)},process.env.DATA_SECRET,eventId()),putOpts());}
export async function roster(){const base=await baseRoster();if(!base.etag)return {...base,allRows:[],updates:{sequence:0,overrides:[]}};const codes=await extraCodes();const rows=[...base.rows];for(let i=0;i<codes.length;i+=20){const found=await Promise.all(codes.slice(i,i+20).map(readExtra));for(const r of found){if(!r)throw Error('ALTA_LECTURA');if(rows.some(p=>p.codigo===r.person.codigo))throw Error('CODIGO_DUPLICADO');rows.push(r.person);}}const updates=await latestUpdates();const allRows=applyOverrides(rows,updates.overrides);return {rows:activeRows(allRows),allRows,etag:base.etag,updates};}
export async function importRoster(raw){
 return withSeatLock(async()=>{
  const current=await roster();
  if(!current.etag){const rows=makeRoster(validateImport(raw));for(const t of seatAvailability(rows)){if(t.capacidad===null)throw Error(`Mesa ${t.mesa} no configurada.`);if(t.exceso)throw Error(`Mesa ${t.mesa}: ${t.asignadas} asignadas para ${t.capacidad} lugares. Corrige la distribución.`);}await put(path(),seal(rows,process.env.DATA_SECRET,eventId()),putOpts());return {creados:rows.length,actualizados:0,sinCambios:0,total:rows.length,protocolarOmitidas:0,archivados:0,reactivados:0};}
  const {changes,...summary}=planImport(current.allRows,raw);await appendUpdates(current.updates,changes);return summary;
 });
}
async function editPersonUnlocked(code,changes){const all=await roster();const old=all.rows.find(p=>p.codigo===code);if(!old)throw Error('Participante no encontrada');const next={...old,...changes,codigo:old.codigo,clave:old.clave};if(all.allRows.some(p=>p.codigo!==code&&personKey(p)===personKey(next)))throw Error('Nombre y empresa duplicados');assertSeat(all.rows,next.mesa,old.mesa,{admin:true});
 await appendUpdates(all.updates,[next]);}
const attendance=createAttendance({get,put,list,readOptions:opts,writeOptions:putOpts,listOptions:authOptions,eventId});
export const {status:arrivalStatus,checkIn,arrivals,reset:resetAttendance}=attendance;

// Las nuevas altas no modifican la nómina importada y usan creación sin sobrescritura.
const lockPath=()=>`ceneventos/${eventId()}/control/asignacion-mesas.lock.json`;
const withSeatLock=createSeatLock({
 acquire:id=>put(lockPath(),JSON.stringify({id,createdAt:new Date().toISOString()}),putOpts()),
 release:lock=>del(lock.url,{...authOptions(),ifMatch:lock.etag}),
 isBusy:async()=>{const r=await get(lockPath(),opts());if(!r)return false;await r.stream?.cancel();return true;},
 onReleaseError:e=>console.error('mesa_lock_release_error',{type:e?.name})
});
const addExtraUnlocked=createFileAddExtra({roster,read:readExtra,create:p=>put(extraPath(p.codigo),seal(p,process.env.DATA_SECRET,eventId()),putOpts()),secret:()=>process.env.DATA_SECRET,eventId,validateSeat:assertSeat});
export async function addExtra(raw,options={}){
 // Todas las altas comparten el bloqueo con las importaciones para evitar duplicados.
 return withSeatLock(async()=>{const all=await roster();const retired=all.allRows.find(p=>p.archivado_en&&personKey(p)===personKey(raw));
 if(retired){if(!options.admin)throw Error('PARTICIPANTE_ARCHIVADA');const {person}=extraPerson(raw,all.rows,{admin:true});assertSeat(all.rows,person.mesa,null,{admin:true});const next={...restorePerson(retired),nombre:person.nombre,empresa:person.empresa,mesa:person.mesa,cargo:person.cargo};await appendUpdates(all.updates,[next]);return next;}
 return addExtraUnlocked(raw,options);});
}
export async function editPerson(code,changes){return withSeatLock(()=>editPersonUnlocked(code,changes));}
export async function setArchived(code,archive){return withSeatLock(async()=>{
 const all=await roster();const old=all.allRows.find(p=>p.codigo===code);if(!old)throw Error('PERSONA_NO_ENCONTRADA');
 if(archive){if(!old.archivado_en)await appendUpdates(all.updates,[archivePerson(old)]);}
 else if(old.archivado_en){if(all.rows.some(p=>personKey(p)===personKey(old)))throw Error('PERSONA_DUPLICADA');assertSeat(all.rows,old.mesa,null,{admin:true});await appendUpdates(all.updates,[restorePerson(old)]);}
 return {ok:true};
});}

// Ventana global persistente: 10 intentos de acceso por 5 minutos. Falla cerrada.
export async function reserveAdminAttempt(now=Date.now()){
 const window=Math.floor(now/300000);
 const p=`ceneventos/${eventId()}/seguridad/admin-intentos.json`;
 for(let i=0;i<8;i++){
  const r=await get(p,opts());
  if(r&&(r.statusCode!==200||!r.stream||!r.blob.etag))throw Error('RATE_READ');
  const previous=r?JSON.parse(await new Response(r.stream).text()):null;
  if(previous&&(!Number.isInteger(previous.window)||!Number.isInteger(previous.count)||previous.count<0))throw Error('RATE_STATE');
  const count=previous?.window===window?previous.count:0;
  if(count>=10)return false;
  try{await put(p,JSON.stringify({window,count:count+1}),r?{...putOpts(),allowOverwrite:true,ifMatch:r.blob.etag}:putOpts());return true;}
  catch(e){if(i===7)throw e;await new Promise(resolve=>setTimeout(resolve,20+Math.random()*60));}
 }
 throw Error('RATE_CONFLICT');
}
