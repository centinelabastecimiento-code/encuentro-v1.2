import {extraPerson} from './acreditacion.js';
// Compare-and-swap keeps the imported roster and concurrent additions intact.
export function createAddExtra({roster,write,delay=ms=>new Promise(r=>setTimeout(r,ms))}){
 return async function addExtra(raw,{admin=false}={}){
  for(let attempt=0;attempt<8;attempt++){
   const {rows,etag}=await roster();if(!etag)throw Error('SIN_NOMINA');
   const {person,created}=extraPerson(raw,rows,{admin});if(!created)return person;
   try{await write([...rows,person],etag);return person;}
   catch(e){const fresh=await roster();if(fresh.etag===etag&&e?.name!=='BlobPreconditionFailedError')throw Error('ALTA_ESCRITURA',{cause:e});await delay(30+Math.random()*100);}
  }
  throw Error('CONFLICTO');
 };
}
