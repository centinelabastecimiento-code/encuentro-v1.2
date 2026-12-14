import {randomBytes} from 'node:crypto';
import {rowOf} from './validation.js';
import {personKey} from './acreditacion.js';
import {seatAvailability} from './seats.js';
import {isProtocol} from './event.js';

export function validateImport(raw){
 if(!Array.isArray(raw)||raw.length<1||raw.length>1000)throw Error('Carga de 1 a 1.000 participantes por archivo');
 const seen=new Set();
 return raw.map((r,i)=>{
  let p;try{p=rowOf({...r,codigo:''});}catch(e){throw Error(`Fila de datos ${i+1}: ${e.message}. Revisa las tres columnas.`);}
  const k=personKey(p);if(seen.has(k))throw Error(`Nombre y empresa duplicados en fila de datos ${i+1}. Corrige el archivo antes de cargar.`);seen.add(k);return p;
 });
}
export function applyOverrides(rows,overrides=[]){
 const map=new Map(rows.map(p=>[p.codigo,p]));for(const p of overrides)map.set(p.codigo,p);return [...map.values()];
}
export function combineOverrides(previous,changes){return applyOverrides(previous,changes);}
// A missing imported person is archived, never physically deleted. Manual additions stay active.
export const activeRows=rows=>rows.filter(p=>!p.archivado_en);
export function archivePerson(person,reason='manual',now=new Date().toISOString()){
 if(isProtocol(person.mesa))throw Error('MESA_PROTOCOLAR');
 return {...person,archivado_en:now,motivo_archivo:reason};
}
export function restorePerson(person){const {archivado_en,motivo_archivo,...rest}=person;return rest;}
export function planImport(current,raw,now=new Date().toISOString()){
 const incoming=validateImport(raw);const byKey=new Map();
 for(const p of current){const k=personKey(p);if(byKey.has(k))byKey.set(k,null);else byKey.set(k,p);}
 const received=new Set();let next=Math.max(0,...current.map(p=>Number(p.codigo.slice(3))).filter(n=>Number.isInteger(n)&&n<500000000))+1;
 let created=0,updated=0,unchanged=0,protocolarOmitidas=0,archived=0,restored=0;const changes=[];
 for(const p of incoming){const k=personKey(p);received.add(k);const old=byKey.get(k);
  if(byKey.has(k)&&!old)throw Error('Nombre y empresa ambiguos en la nómina actual. Corrige las homónimas desde Administración.');
  if(isProtocol(p.mesa)||isProtocol(old?.mesa)){protocolarOmitidas++;continue;}
  if(old){const person={...restorePerson(old),nombre:p.nombre,empresa:p.empresa,mesa:p.mesa};if(p.cargo)person.cargo=p.cargo;
   if(JSON.stringify(old)===JSON.stringify(person)){unchanged++;continue;}changes.push(person);updated++;if(old.archivado_en)restored++;
  }else{if(next>=500000000)throw Error('Carga excede rango de códigos CEN');changes.push({...p,codigo:`CEN${String(next++).padStart(3,'0')}`,clave:randomBytes(8).toString('hex').toUpperCase(),origen:'nomina'});created++;}
 }
 for(const p of activeRows(current)){if(!isProtocol(p.mesa)&&p.origen!=='adicional'&&!received.has(personKey(p))){changes.push(archivePerson(p,'fuera_de_nomina',now));archived++;}}
 const final=activeRows(applyOverrides(current,changes));if(final.length>2000)throw Error('Carga supera el máximo de 2.000 personas activas por evento');
 const before=new Map(seatAvailability(activeRows(current)).map(t=>[t.mesa,t]));
 const priorByCode=new Map(current.map(p=>[p.codigo,p]));
 for(const p of activeRows(changes)){const t=before.get(p.mesa);if((!t||t.capacidad===null)&&(priorByCode.get(p.codigo)?.mesa!==p.mesa||priorByCode.get(p.codigo)?.archivado_en))throw Error(`Mesa ${p.mesa} no configurada. Revisa las mesas del archivo.`);}
 for(const t of seatAvailability(final)){if(!t.protocolar&&t.exceso>0)throw Error(`Mesa ${t.mesa}: ${t.asignadas} asignadas para ${t.capacidad} lugares (incluye altas manuales activas). Corrige la distribución; no se guardó ningún cambio.`);}
 return {changes,creados:created,actualizados:updated,sinCambios:unchanged,total:final.length,protocolarOmitidas,archivados:archived,reactivados:restored};
}
