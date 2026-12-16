import {createHmac,randomBytes} from 'node:crypto';
import {equal} from './core.js';
// Never expose configuration values to the browser. Preserve existing signing keys.
export function adminConfig(env=process.env){
 const pin=typeof env.ADMIN_PIN==='string'?env.ADMIN_PIN.trim():'';
 if(!validAdminPin(pin))return {error:'ADMIN_PIN debe contener exactamente seis números en Vercel.'};
 const password=env.ADMIN_PASSWORD;
 const data=env.DATA_SECRET;
 const secret=typeof password==='string'&&password.trim().length>=24?password:typeof data==='string'&&data.trim().length>=32?createHmac('sha256',data).update('ceneventos/admin-session/v8.1').digest('hex'):null;
 if(!secret)return {error:'Configura ADMIN_PASSWORD de al menos 24 caracteres o conserva DATA_SECRET de al menos 32.'};
 return {pin,secret};
}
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

// Recovery requires the separately configured long password AND the PIN.
// Never use DATA_SECRET as a credential entered by an administrator.
export function validEmergencyAccess(body,env=process.env){
 const configured=env.ADMIN_PASSWORD;
 const pin=typeof env.ADMIN_PIN==='string'?env.ADMIN_PIN.trim():'';
 if(typeof configured!=='string'||configured.trim().length<24||!validAdminPin(pin))return false;
 if(typeof body?.recovery!=='string'||body.recovery.length>512||!validAdminPin(body?.pin))return false;
 const passOK=equal(configured,body.recovery),pinOK=equal(pin,body.pin);
 return passOK&&pinOK;
}
