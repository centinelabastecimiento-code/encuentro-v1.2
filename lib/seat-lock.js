import {randomUUID} from 'node:crypto';
// La adquisición es create-only; la liberación es condicional al ETag propio.
// No se roba un bloqueo activo. Si la función termina abruptamente, el bloqueo queda
// para revisión administrativa. No se eliminan datos de asistentes.
export function createSeatLock({acquire,release,isBusy,delay=ms=>new Promise(r=>setTimeout(r,ms)),onReleaseError=()=>{},attempts=10}){
 return async function withSeatLock(work){
  let lock;
  for(let i=0;i<attempts;i++){
   try{lock=await acquire(randomUUID());break;}catch(e){if(!await isBusy(e))throw Error('MESAS_BLOQUEO',{cause:e});if(i===attempts-1)throw Error('MESAS_OCUPADAS');await delay(150+Math.floor(Math.random()*150));}
  }
  if(!lock?.etag||!lock?.url)throw Error('MESAS_BLOQUEO');
  try{return await work();}finally{try{await release(lock);}catch(e){onReleaseError(e);}}
 };
}
