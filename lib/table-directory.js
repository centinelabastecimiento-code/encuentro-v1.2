// Consulta pública de ubicación, sin claves, estados de asistencia ni códigos internos.
const fold=v=>String(v??'').trim().normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ');
export function tableDirectory(rows,query){
 if(typeof query!=='string'||query.length>120)return [];
 const q=fold(query);if(q.length<3)return [];
 const terms=q.split(' ');
 return rows.filter(p=>!p.archivado_en&&terms.every(t=>fold(`${p.nombre} ${p.empresa}`).includes(t)))
 .sort((a,b)=>a.nombre.localeCompare(b.nombre,'es')).slice(0,8)
 .map(({nombre,empresa,mesa})=>({nombre,empresa,mesa:mesa??null}));
}
