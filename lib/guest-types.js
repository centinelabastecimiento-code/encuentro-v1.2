// La categoría es explícita. AMSA por sí solo no identifica a un ejecutivo.
export const guestTypes=['Ejecutivo','Invitada','Empleabilidad','Back Up','Otro'];
const fold=v=>String(v??'').trim().normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
export function guestGroup(p){if(Number(p.mesa)===1)return 'protocolo';return /^ejecutiv[oa]s?$/.test(fold(p.cargo))?'ejecutivos':'otros';}
export function directoryRows(rows,query='',group='prioritarios'){
 const words=fold(query).split(/\s+/).filter(Boolean);
 return rows.filter(p=>{const g=guestGroup(p);return (group==='todos'||group===g||(group==='prioritarios'&&g!=='otros'))&&words.every(w=>fold(`${p.nombre} ${p.empresa} ${p.mesa??''}`).includes(w));}).sort((a,b)=>(a.mesa??999)-(b.mesa??999)||a.nombre.localeCompare(b.nombre,'es'));
}
