export const event={title:'Tercer Encuentro de Mujeres Empresas Colaboradoras',date:'16 de diciembre de 2026',time:'09:00 – 13:00 hrs.',place:'Hotel Antofagasta',maps:'https://www.google.com/maps/search/?api=1&query=Hotel+Antofagasta+Chile',layoutConfirmed:false,tableCapacity:8};
// Edita cantidad, posiciones y capacidades según el plano oficial.
// Para excepciones, agrega la propiedad capacidad al objeto de la mesa.
export const capacidadesPorMesa={}; // Ejemplo: {1:10, 20:6}
export const tables=Array.from({length:20},(_,i)=>({id:i+1,x:70+(i%4)*105,y:100+Math.floor(i/4)*80,capacidad:capacidadesPorMesa[i+1]??event.tableCapacity}));
