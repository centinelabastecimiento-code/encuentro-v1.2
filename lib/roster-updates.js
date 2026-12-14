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
export function planImport(current,raw){
 const incoming=validateImport(raw);const byKey=new Map();
 for(const p of current){const k=personKey(p);if(byKey.has(k))byKey.set(k,null);else byKey.set(k,p);}
 let next=Math.max(0,...current.map(p=>Number(p.codigo.slice(3))).filter(n=>Number.isInteger(n)&&n<500000000))+1;
 let created=0,updated=0,unchanged=0,protocolarOmitidas=0;const changes=[];
 for(const p of incoming){const k=personKey(p);const old=byKey.get(k);
  if(byKey.has(k)&&!old)throw Error('Nombre y empresa ambiguos en la nómina actual. Corrige las homónimas desde Administración.');
  // La primera carga se realiza por separado. En recargas no se modifica ni se incorpora nadie a protocolo.
  if(isProtocol(p.mesa)||isProtocol(old?.mesa)){protocolarOmitidas++;continue;}
  if(old){const person={...old,nombre:p.nombre,empresa:p.empresa,mesa:p.mesa};if(p.cargo)person.cargo=p.cargo;
   if(JSON.stringify(old)===JSON.stringify(person)){unchanged++;continue;}changes.push(person);updated++;
  }else{if(next>=500000000)throw Error('Carga excede rango de códigos CEN');changes.push({...p,codigo:`CEN${String(next++).padStart(3,'0')}`,clave:randomBytes(8).toString('hex').toUpperCase(),origen:'nomina'});created++;}
 }
 const final=applyOverrides(current,changes);if(final.length>2000)throw Error('Carga supera el máximo de 2.000 personas por evento');
 // Evaluar en conjunto: permite intercambiar mesas llenas y conservar excedentes existentes, no aumentarlos.
 const before=new Map(seatAvailability(current).map(t=>[t.mesa,t]));
 const priorByCode=new Map(current.map(p=>[p.codigo,p]));
 for(const p of changes){const t=before.get(p.mesa);if((!t||t.capacidad===null)&&priorByCode.get(p.codigo)?.mesa!==p.mesa)throw Error(`Mesa ${p.mesa} no configurada. Revisa las mesas del archivo.`);}
 for(const t of seatAvailability(final)){if(t.exceso>(before.get(t.mesa)?.exceso||0))throw Error(`Mesa ${t.mesa}: ${t.asignadas} asignadas para ${t.capacidad} lugares. Corrige la distribución; no se guardó ningún cambio.`);}
 return {changes,creados:created,actualizados:updated,sinCambios:unchanged,total:final.length,protocolarOmitidas};
}
