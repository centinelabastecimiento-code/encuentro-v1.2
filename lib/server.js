import 'server-only';
import {get,put,list} from '@vercel/blob';
import {seal,unseal,makeRoster} from './core.js';
import {createFileAddExtra} from './extra-files.js';
import {personKey} from './acreditacion.js';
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
export async function roster(){const base=await baseRoster();if(!base.etag)return base;const codes=await extraCodes();const rows=[...base.rows];for(let i=0;i<codes.length;i+=20){const found=await Promise.all(codes.slice(i,i+20).map(readExtra));for(const r of found){if(!r)throw Error('ALTA_LECTURA');if(rows.some(p=>p.codigo===r.person.codigo))throw Error('CODIGO_DUPLICADO');rows.push(r.person);}}return {rows,etag:base.etag};}
export async function importRoster(raw){const rows=makeRoster(raw);if((await baseRoster()).etag)throw Error('Ya existe una nómina: edita las filas o usa un EVENT_ID nuevo. No se reemplaza la nómina para preservar los códigos.');try{await put(path(),seal(rows,process.env.DATA_SECRET,eventId()),putOpts());}catch(e){if((await baseRoster()).etag)throw Error('Ya existe una nómina. No se reemplazó.');throw e;}return rows.length;}
export async function editPerson(code,changes){const all=await roster();const old=all.rows.find(p=>p.codigo===code);if(!old)throw Error('Participante no encontrada');const next={...old,...changes,codigo:old.codigo,clave:old.clave};if(all.rows.some(p=>p.codigo!==code&&personKey(p)===personKey(next)))throw Error('Nombre y empresa duplicados');
 if(/^CEN[5-9]\d{8}$/.test(code)){const r=await readExtra(code);if(!r||JSON.stringify(r.person)!==JSON.stringify(old))throw Error('CONFLICTO');await put(extraPath(code),seal(next,process.env.DATA_SECRET,eventId()),{...putOpts(),allowOverwrite:true,ifMatch:r.etag});return;}
 const {rows,etag}=await baseRoster();const i=rows.findIndex(p=>p.codigo===code);if(i<0||JSON.stringify(rows[i])!==JSON.stringify(old))throw Error('CONFLICTO');rows[i]=next;await put(path(),seal(rows,process.env.DATA_SECRET,eventId()),{...putOpts(),allowOverwrite:true,ifMatch:etag});}
const attendance=createAttendance({get,put,list,readOptions:opts,writeOptions:putOpts,listOptions:authOptions,eventId});
export const {status:arrivalStatus,checkIn,arrivals,reset:resetAttendance}=attendance;

// Las nuevas altas no modifican la nómina importada y usan creación sin sobrescritura.
export const addExtra=createFileAddExtra({roster,read:readExtra,create:p=>put(extraPath(p.codigo),seal(p,process.env.DATA_SECRET,eventId()),putOpts()),secret:()=>process.env.DATA_SECRET,eventId});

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
