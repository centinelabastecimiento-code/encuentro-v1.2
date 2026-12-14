import {event,tables,isProtocol} from './event.js';
// Las invitaciones pendientes reservan su silla. Protocolo no ofrece cupos al público ni al administrador.
export function seatAvailability(rows, configured=tables, defaultCapacity=event.tableCapacity){
 const counts=new Map();
 for(const p of rows){if(p.mesa==null||p.mesa==='')continue;const id=Number(p.mesa);if(!Number.isInteger(id)||id<1)continue;const n=counts.get(id)||{asignadas:0,presentes:0};n.asignadas++;if(p.fecha_hora)n.presentes++;counts.set(id,n);}
 const known=new Map(configured.map(t=>[t.id,t.capacidad??defaultCapacity]));
 const ids=[...new Set([...known.keys(),...counts.keys()])].sort((a,b)=>a-b);
 return ids.map(mesa=>{const capacidad=known.get(mesa)??null;const {asignadas=0,presentes=0}=counts.get(mesa)||{};const protocolar=isProtocol(mesa);return {mesa,capacidad,asignadas,presentes,protocolar,libres:protocolar?0:capacidad===null?null:Math.max(0,capacidad-asignadas),exceso:capacidad===null?0:Math.max(0,asignadas-capacidad)};});
}
export function assertSeat(rows,mesa,previous=null){
 if(isProtocol(previous)&&!isProtocol(mesa))throw Error('MESA_PROTOCOLAR');
 if(mesa==null||mesa===''||Number(mesa)===Number(previous))return;
 if(isProtocol(mesa))throw Error('MESA_PROTOCOLAR');
 const t=seatAvailability(rows).find(t=>t.mesa===Number(mesa));
 if(!t||t.capacidad===null)throw Error('MESA_NO_CONFIGURADA');
 if(t.libres<1)throw Error('MESA_LLENA');
}
export const seatErrors={MESA_PROTOCOLAR:'Mesa 1 protocolar: sus integrantes y asignaciones están protegidos. Selecciona otra mesa.',MESA_LLENA:'Esa mesa ya está completa. Actualiza los cupos y selecciona otra.',MESA_NO_CONFIGURADA:'Esa mesa no está configurada para nuevas asignaciones. Selecciona otra.',MESAS_OCUPADAS:'Se está asignando una mesa en otro dispositivo. Reintenta en unos segundos.',MESAS_BLOQUEO:'No se pudo verificar el control de cupos. Consulta a Administración.'};
