export const event={title:'Tercer Encuentro de Mujeres Empresas Colaboradoras',date:'16 de diciembre de 2026',time:'09:00 – 13:00 hrs.',place:'Hotel Antofagasta',maps:'https://www.google.com/maps/search/?api=1&query=Hotel+Antofagasta+Chile',layoutConfirmed:false,tableCapacity:8};
// Edita las posiciones según el plano oficial. Si no está confirmado, se muestra solo la mesa asignada.
export const tables=Array.from({length:20},(_,i)=>({id:i+1,x:70+(i%4)*105,y:100+Math.floor(i/4)*80}));
