export const event={title:'Tercer Encuentro de Mujeres Empresas Colaboradoras',date:'16 de diciembre de 2026',time:'09:00 – 13:00 hrs.',place:'Hotel Antofagasta',maps:'https://www.google.com/maps/search/?api=1&query=Hotel+Antofagasta+Chile',layoutConfirmed:true,tableCapacity:9};
// Layout del 15 de diciembre: 17 mesas. El plano indica 8 sillas físicas.
// Límite operativo: 9 asignaciones por mesa; el plano original dibuja 8 sillas.
export const capacidadesPorMesa={};
export const isProtocol=mesa=>Number(mesa)===1;
// Orden visto desde la entrada hacia el escenario. Coordenadas del SVG (760 x 535).
export const layoutRows=[[3,2,1,4,5],[6,7,8,9],[10,11,12,13],[14,15,16,17]];
const centers=layoutRows.flatMap((row,r)=>row.map((id,c)=>({id,x:(r%2?170:100)+140*c,y:105+110*r})));
export const tables=centers.sort((a,b)=>a.id-b.id).map(t=>({...t,capacidad:capacidadesPorMesa[t.id]??event.tableCapacity,protocolar:isProtocol(t.id)}));
