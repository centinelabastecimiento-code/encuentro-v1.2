import test from 'node:test';import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
// Isolated in-memory implementation of the Blob contract; no real account or personal data.
const fake=`const files=new Map();let version=0;
const toPath=p=>p.startsWith('mock:')?p.slice(5):p;
export async function put(p,body,o={}){p=toPath(p);const old=files.get(p);if(old&&!o.allowOverwrite)throw Error('exists');if(o.ifMatch&&old?.blob.etag!==o.ifMatch)throw Error('etag');const blob={pathname:p,url:'mock:'+p,etag:String(++version),uploadedAt:new Date()};files.set(p,{blob,body:String(body)});return blob;}
export async function get(p){const r=files.get(toPath(p));return r?{statusCode:200,blob:r.blob,stream:new Response(r.body).body}:null;}
export async function list(o={}){return {blobs:[...files.values()].map(x=>x.blob).filter(b=>b.pathname.startsWith(o.prefix||'')),hasMore:false};}
export async function del(p,o={}){p=toPath(p);if(o.ifMatch&&files.get(p)?.blob.etag!==o.ifMatch)throw Error('etag');files.delete(p);}`;
const url='data:text/javascript,'+encodeURIComponent(fake);
const hook=registerHooks({resolve(s,c,next){if(s==='@vercel/blob')return {url,shortCircuit:true};if(s==='server-only')return {url:'data:text/javascript,export%20%7B%7D',shortCircuit:true};return next(s,c);}});
process.env.EVENT_ID='integracion-prueba';process.env.DATA_SECRET='s'.repeat(32);
const server=await import('../lib/server.js');const blob=await import(url);const {seal,makeRoster}=await import('../lib/core.js');
hook.deregister();
const raw=(nombre,mesa,empresa='AMSA')=>({nombre,mesa,empresa});
test('integra nómina histórica, altas, edición, recarga y asistencia sin sobrescribir archivo base',async()=>{
 const base='ceneventos/integracion-prueba/nomina.json';
 const original=seal(makeRoster([raw('Ana Pérez',3),raw('María Soto',1)]),process.env.DATA_SECRET,process.env.EVENT_ID);
 const initial=await blob.put(base,original);const first=await server.checkIn('CEN001');
 const extra=await server.addExtra(raw('Carolina Rojas',3),{admin:true});await server.checkIn(extra.codigo);
 const updated=await server.importRoster([raw('ANA PEREZ',2),raw('Carolina Rojas',4),raw('Daniela Torres',2)]);
 assert.deepEqual(updated,{creados:1,actualizados:2,sinCambios:0,total:3,protocolarOmitidas:0,archivados:1,reactivados:0});
 await server.editPerson('CEN003',{mesa:5});const roster=await server.roster();
 assert.equal(roster.rows.find(p=>p.codigo==='CEN003').mesa,5);assert.equal(roster.rows.find(p=>p.codigo===extra.codigo).mesa,4);
 assert.equal((await server.arrivalStatus('CEN001')).fecha_hora,first.fecha_hora);assert.equal((await server.arrivals()).size,2);
 const unchanged=await server.importRoster([raw('Daniela Torres',5)]);assert.equal(unchanged.sinCambios,1);assert.equal(unchanged.archivados,2);assert.equal((await server.roster()).rows.some(p=>p.codigo==='CEN001'),false);assert.equal((await server.roster()).allRows.find(p=>p.codigo==='CEN001').archivado_en!==undefined,true);
 assert.equal((await blob.get(base)).blob.etag,initial.etag);assert.equal(await new Response((await blob.get(base)).stream).text(),original);
 const protocol=await server.importRoster([raw('María Soto',1),raw('Persona Nueva',1)]);assert.equal(protocol.protocolarOmitidas,0);assert.equal(protocol.total,2);assert.equal((await server.roster()).rows.find(p=>p.codigo==='CEN002').mesa,1);
 await server.editPerson('CEN002',{mesa:2});await server.editPerson('CEN002',{mesa:1});
 await assert.rejects(server.addExtra(raw('Persona Pública',1),{allowSeat:true}),/MESA_PROTOCOLAR/);
 const newProtocol=await server.addExtra(raw('Persona Manual',1),{admin:true});assert.equal(newProtocol.mesa,1);
 await server.setArchived(newProtocol.codigo,true);assert.equal((await server.roster()).rows.some(p=>p.codigo===newProtocol.codigo),false);
 assert.ok((await server.arrivalStatus(extra.codigo)).fecha_hora);const restored=await server.addExtra(raw('Carolina Rojas',1),{admin:true});assert.equal(restored.codigo,extra.codigo);assert.equal(restored.mesa,1);assert.ok((await server.arrivalStatus(extra.codigo)).fecha_hora);
 await server.setArchived('CEN002',true);assert.equal((await server.roster()).rows.some(p=>p.codigo==='CEN002'),false);
 assert.equal((await blob.list({prefix:'ceneventos/integracion-prueba/control/asignacion-mesas.lock.json'})).blobs.length,0);
});
