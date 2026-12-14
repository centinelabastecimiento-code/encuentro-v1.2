import {createHmac,randomBytes} from 'node:crypto';
import {equal} from './core.js';
import {normal,isCode} from './validation.js';
export const fold=v=>normal(v).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
export const personKey=p=>JSON.stringify([fold(p.nombre),fold(p.empresa)]);

export function findPeople(rows,nombre='',empresa=''){
 const qName=fold(nombre), qCompany=fold(empresa);
 const nameWords=qName.split(' ').filter(Boolean);
 if(qName.length<3 && qCompany.length<2) return [];
 return rows.filter(p=>{
   const fn=fold(p.nombre), fc=fold(p.empresa);
   const nameOk=!nameWords.length || nameWords.every(w=>fn.includes(w));
   const companyOk=!qCompany || fc.includes(qCompany);
   return nameOk && companyOk;
 }).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es')).slice(0,8);
}

export function extraPerson(raw,rows,{admin=false,allowSeat=false}={}){
 const nombre=normal(raw.nombre),empresa=normal(raw.empresa),cargo=normal(raw.cargo);
 if(nombre.length<6||nombre.length>120||nombre.split(' ').length<2||empresa.length<2||empresa.length>120||cargo.length>100)throw Error('DATOS_INVALIDOS');
 const mesa=(admin||allowSeat)&&raw.mesa!=null&&String(raw.mesa).trim()!==''?Number(raw.mesa):null;
 if(mesa!==null&&(!Number.isInteger(mesa)||mesa<1||mesa>999))throw Error('DATOS_INVALIDOS');
 const person={nombre,empresa,cargo,mesa,origen:'adicional'};
 const old=rows.find(p=>personKey(p)===personKey(person));if(old)return {person:old,created:false};
 if(rows.length>=2000)throw Error('CUPO_MAXIMO');
 const next=Math.max(0,...rows.map(p=>Number(p.codigo.slice(3))||0))+1;
 return {person:{...person,codigo:`CEN${String(next).padStart(3,'0')}`,clave:randomBytes(8).toString('hex').toUpperCase()},created:true};
}
function sign(payload,secret,event){if(!secret||secret.length<32)throw Error('DATA_SECRET inválido');return createHmac('sha256',secret).update(`acreditacion-v5:${event}:${payload}`).digest('base64url');}
export function selectionToken(code,secret,event,now=Date.now()){const payload=`${code}.${now+15*60*1000}`;return `${payload}.${sign(payload,secret,event)}`;}
export function verifySelection(token,secret,event,now=Date.now()){if(typeof token!=='string'||token.length>150)return null;const parts=token.split('.');if(parts.length!==3)return null;const [code,exp,sig]=parts;if(!isCode(code)||!/^[0-9]{13}$/.test(exp)||Number(exp)<now||Number(exp)>now+15*60*1000||!equal(sig,sign(`${code}.${exp}`,secret,event)))return null;return code;}
