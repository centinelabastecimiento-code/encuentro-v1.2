import {createHmac} from 'node:crypto';
import {extraPerson,personKey} from './acreditacion.js';
// Each additional person is a private, encrypted, create-only blob. Never rewrite the imported roster on an addition.
// Reserved nine-digit CEN range avoids collisions with existing sequential identifiers.
export function extraCode(person,secret,event,attempt=0){
 const digest=createHmac('sha256',secret).update(JSON.stringify(['extra-v1',event,personKey(person),attempt])).digest();
 return `CEN${500000000+digest.readUInt32BE(0)%500000000}`;
}
export function createFileAddExtra({roster,read,create,secret,eventId,codeFor=extraCode,validateSeat=()=>{}}){
 return async function add(raw,{admin=false,allowSeat=false}={}){
  const {rows,allRows=rows,etag}=await roster();if(!etag)throw Error('SIN_NOMINA');
  const {person,created}=extraPerson(raw,rows,{admin,allowSeat});if(!created)return person;
  validateSeat(rows,person.mesa,null,{admin});
  for(let i=0;i<12;i++){
   const codigo=codeFor(person,secret(),eventId(),i);
   const inRoster=allRows.find(p=>p.codigo===codigo);
   if(inRoster){if(personKey(inRoster)===personKey(person)){if(inRoster.archivado_en)throw Error('PARTICIPANTE_ARCHIVADA');return inRoster;}continue;}
   const candidate={...person,codigo};
   try{await create(candidate);return candidate;}
   catch(e){
    // An identical concurrent request will find the first successful write. Never overwrite.
    let found;try{found=await read(codigo);}catch{throw Error('ALTA_LECTURA',{cause:e});}
    if(!found)throw Error('ALTA_ESCRITURA',{cause:e});
    if(personKey(found.person)===personKey(candidate))return found.person;
   }
  }
  throw Error('CONFLICTO');
 };
}
