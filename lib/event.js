export const event={title:'Tercer Encuentro de Mujeres Empresas Colaboradoras',date:'16 de diciembre de 2026',time:'09:00 – 13:00 hrs.',place:'Hotel Antofagasta',maps:'https://www.google.com/maps/search/?api=1&query=Hotel+Antofagasta+Chile',layoutConfirmed:false,tableCapacity:10};
// Distribución indicada por organización: mesas 1 a 16. Diez sillas por mesa es una hipótesis operativa, confirmar con hotel.
export const capacidadesPorMesa={}; // Ejemplo: {2:9, 7:10}
export const isProtocol=mesa=>Number(mesa)===1;
export const tables=Array.from({length:16},(_,i)=>({id:i+1,x:70+(i%4)*105,y:100+Math.floor(i/4)*80,capacidad:capacidadesPorMesa[i+1]??event.tableCapacity,protocolar:isProtocol(i+1)}));
