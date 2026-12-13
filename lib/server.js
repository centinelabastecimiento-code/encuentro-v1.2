import 'server-only';
import {get,put,list} from '@vercel/blob';
import {seal,unseal,makeRoster} from './core.js';
import {verifyAdminToken} from './admin-auth.js';
export function eventId(){const e=process.env.EVENT_ID;if(!e||!/^[-a-zA-Z0-9_]{1,80}$/.test(e))throw Error('EVENT_ID inválido');return e;}
const path=()=>`ceneventos/${eventId()}/nomina.json`;
const prefix=()=>`ceneventos/${eventId()}/asistencias/`;
export const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export function isAdmin(req){const auth=req.headers.get('authorization')||'';return auth.startsWith('Bearer ')&&verifyAdminToken(auth.slice(7),process.env.ADMIN_PASSWORD,process.env.ADMIN_PIN,eventId());}
const opts=()=>({access:'private',token:process.env.BLOB_READ_WRITE_TOKEN,useCache:false});
const putOpts=()=>({access:'private',token:process.env.BLOB_READ_WRITE_TOKEN,addRandomSuffix:false,allowOverwrite:false,contentType:'application/json'});
export async function roster(){const r=await get(path(),opts());if(!r)return {rows:[],etag:null};if(r.statusCode!==200||!r.stream)throw Error('Lectura de nómina fallida');const rows=unseal(await new Response(r.stream).text(),process.env.DATA_SECRET,eventId());return {rows,etag:r.blob.etag};}
export async function importRoster(raw){const rows=makeRoster(raw);if((await roster()).etag)throw Error('Ya existe una nómina: edita las filas o usa un EVENT_ID nuevo. No se reemplaza la nómina para preservar los códigos.');try{await put(path(),seal(rows,process.env.DATA_SECRET,eventId()),putOpts());}catch(e){if((await roster()).etag)throw Error('Ya existe una nómina. No se reemplazó.');throw e;}return rows.length;}
export async function editPerson(code,changes){const {rows,etag}=await roster();const i=rows.findIndex(p=>p.codigo===code);if(i<0||!etag)throw Error('Participante no encontrada');rows[i]={...rows[i],...changes,codigo:rows[i].codigo,clave:rows[i].clave};if(rows.some((p,j)=>i!==j&&p.nombre.toLowerCase()===rows[i].nombre.toLowerCase()&&p.empresa.toLowerCase()===rows[i].empresa.toLowerCase()))throw Error('Nombre y empresa duplicados');await put(path(),seal(rows,process.env.DATA_SECRET,eventId()),{...putOpts(),allowOverwrite:true,ifMatch:etag});}
export async function arrival(code){const r=await get(`${prefix()}${code}.json`,opts());if(!r)return null;if(r.statusCode!==200)throw Error('Lectura de asistencia fallida');await r.stream?.cancel();return new Date(r.blob.uploadedAt).toISOString();}
export async function checkIn(code){const p=`${prefix()}${code}.json`;try{await put(p,'{}',putOpts());}catch(e){const existing=await arrival(code);if(existing)return existing;throw e;}const saved=await arrival(code);if(!saved)throw Error('No se pudo verificar la escritura; reintenta');return saved;}
export async function arrivals(){const result=new Map();let cursor;do{const r=await list({prefix:prefix(),limit:1000,cursor,token:process.env.BLOB_READ_WRITE_TOKEN});for(const b of r.blobs){const c=b.pathname.slice(prefix().length).replace(/\.json$/,'');if(/^CEN\d{3,9}$/.test(c))result.set(c,new Date(b.uploadedAt).toISOString());}cursor=r.hasMore?r.cursor:undefined;if(r.hasMore&&!cursor)throw Error('Listado incompleto');}while(cursor);return result;}

// Las altas adicionales conservan la nómina y sus códigos mediante escritura condicional.
export async function addExtra(raw){
 const {extraPerson}=await import('./acreditacion.js');
 for(let attempt=0;attempt<8;attempt++){
  const {rows,etag}=await roster();if(!etag)throw Error('SIN_NOMINA');
  const {person,created}=extraPerson(raw,rows);if(!created)return person;
  try{await put(path(),seal([...rows,person],process.env.DATA_SECRET,eventId()),{...putOpts(),allowOverwrite:true,ifMatch:etag});return person;}
  catch(e){if(e?.name!=='BlobPreconditionFailedError'&&(await roster()).etag===etag)throw e;await new Promise(r=>setTimeout(r,30+Math.random()*100));}
 }
 throw Error('CONFLICTO');
}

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
