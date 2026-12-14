export const normal = v => String(v??'').trim().replace(/\s+/g,' ');
export const code = v => normal(v).toUpperCase();
export const isCode = v => /^CEN\d{3,9}$/.test(v);
export function rowOf(r,{allowUnassigned=false}={}){
 const item={codigo:code(r.codigo),nombre:normal(r.nombre),empresa:normal(r.empresa),cargo:normal(r.cargo),mesa:allowUnassigned&&(r.mesa==null||String(r.mesa).trim()==='')?null:Number(r.mesa)};
 if(item.codigo&&!isCode(item.codigo)) throw Error('Código CEN inválido');
 if(item.nombre.length<2||item.nombre.length>120||item.empresa.length<2||item.empresa.length>120||item.cargo.length>100||(!(allowUnassigned&&item.mesa===null)&&(!Number.isInteger(item.mesa)||item.mesa<1||item.mesa>999))) throw Error('Nombre, empresa o mesa inválidos');
 return item;
}
export const csvCell=v=>'"'+String(v??'').replace(/^[\s\u0000-\u001f]*[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
export const chileDate=v=>v?new Date(v).toLocaleString('es-CL',{timeZone:'America/Santiago',dateStyle:'short',timeStyle:'medium'}):'—';
