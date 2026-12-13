import {createHmac,randomBytes} from 'node:crypto';
import {equal} from './core.js';
export const SESSION_MS=2*60*60*1000;
export const validAdminPin=p=>typeof p==='string'&&/^\d{6}$/.test(p);
function signature(payload,secret,pin,event){return createHmac('sha256',secret).update(JSON.stringify(['admin-v6',event,pin,payload])).digest('base64url');}
export function issueAdminToken(secret,pin,event,now=Date.now()){
 if(typeof secret!=='string'||secret.length<24||!validAdminPin(pin))throw Error('ADMIN_CONFIG');
 const payload=`${now+SESSION_MS}.${randomBytes(16).toString('hex')}`;
 return `${payload}.${signature(payload,secret,pin,event)}`;
}
export function verifyAdminToken(token,secret,pin,event,now=Date.now()){
 if(typeof secret!=='string'||secret.length<24||!validAdminPin(pin)||typeof token!=='string'||token.length>150)return false;
 const [exp,nonce,sig,...rest]=token.split('.');
 if(rest.length||!/^\d{13}$/.test(exp)||!/^[a-f0-9]{32}$/.test(nonce||'')||Number(exp)<=now||Number(exp)>now+SESSION_MS)return false;
 return equal(sig,signature(`${exp}.${nonce}`,secret,pin,event));
}
