import test from 'node:test';
import assert from 'node:assert/strict';
import {tables,layoutRows} from '../lib/event.js';
import {seatAvailability,assertSeat} from '../lib/seats.js';
test('plano actual conserva orden de las cuatro filas y 17 mesas únicas',()=>{
 assert.deepEqual(layoutRows,[[3,2,1,4,5],[6,7,8,9],[10,11,12,13],[14,15,16,17]]);
 assert.equal(new Set(tables.map(t=>t.id)).size,17);
 assert.equal(tables.find(t=>t.id===1).x,380);
 assert.equal(tables.find(t=>t.id===17).y,435);
 assert.equal(tables.find(t=>t.id===13).x,520);
});
test('17 mesas de 8 cupos; protocolo no ofrece cupos',()=>{
 const a=seatAvailability([]);assert.equal(a.length,17);assert.equal(a[16].capacidad,8);assert.equal(a[16].libres,8);assert.ok(a.every(t=>t.capacidad===8));assert.equal(a.reduce((n,t)=>n+t.libres,0),128);assert.equal(a[0].libres,0);
 const rows=Array.from({length:8},()=>({mesa:17}));assert.throws(()=>assertSeat(rows,17),/MESA_LLENA/);
});
