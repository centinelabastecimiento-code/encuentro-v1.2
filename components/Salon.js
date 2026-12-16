import {tables} from '../lib/event.js';

// Plano general o personalizado, sin nombres ni ocupación privada.
export default function Salon({mesa=null}) {
 const id=Number(mesa);
 const target=tables.find(t=>t.id===id);
 if(mesa!=null&&!target)return <p className="notice">Consulta al equipo de acreditación la ubicación de tu mesa.</p>;
 const label=target?`Mesa ${String(id).padStart(2,'0')}`:'Distribución general';
 return <section className="arrival-map" aria-label={target?`Ubicación de la ${label}`:label}>
  <div className="arrival-map-heading"><div><div className="eyebrow">UBICACIÓN EN EL SALÓN</div><h3>{target?'Encuentra tu mesa':'Distribución de mesas'}</h3></div><span className="map-badge">{label}</span></div>
  <svg className="arrival-plan" viewBox="0 0 760 535" role="img" aria-label={target?`Plano actual del salón: ${label} destacada. Escenario arriba y entrada abajo.`:'Plano de las 17 mesas; escenario arriba y entrada abajo.'}>
   <rect x="12" y="12" width="736" height="480" rx="8" fill="#fff"/>
   <path d="M350 492 H12 V12 H748 V492 H410" fill="none" stroke="#527678" strokeWidth="3"/>
   <path d="M12 20 Q12 12 20 12 H740 Q748 12 748 20 V48 H12 Z" fill="#d1ece8"/>
   <path d="M12 48 H748" stroke="#527678" strokeWidth="2"/>
   <text x="380" y="36" textAnchor="middle" fontSize="18" fontWeight="800" fill="#185459">ESCENARIO</text>
   {tables.map(t=>{const active=t.id===id;return <g key={t.id}>
    {active&&<circle cx={t.x} cy={t.y} r="49" fill="#ddf5e9" stroke="#13865c" strokeWidth="3" strokeDasharray="5 4"/>}
    {Array.from({length:8},(_,i)=>{const a=(i+0.5)*Math.PI/4;return <circle key={i} cx={t.x+40*Math.cos(a)} cy={t.y+40*Math.sin(a)} r="5" fill={active?'#83cda7':'#fff'} stroke="#789b9d"/>;})}<circle cx={t.x} cy={t.y} r="30" fill={active?'#006b4c':t.protocolar?'#edf1f1':'#d2e7e6'} stroke={active?'#00543d':'#789b9d'} strokeWidth={active?4:2}/>
    <text x={t.x} y={t.y+7} textAnchor="middle" fontSize="23" fontWeight="800" fill={active?'white':'#284f54'}>{t.id}</text>
    {t.protocolar&&<text x={t.x} y={t.y+65} textAnchor="middle" fontSize="12" fontWeight="700" fill="#526d70">PROTOCOLAR</text>}
    {active&&!t.protocolar&&<text x={t.x} y={t.y+45} textAnchor="middle" fontSize="15" fontWeight="800" fill="#006b4c">TU MESA</text>}
   </g>})}
   <path d="M380 515 V472 M366 487 L380 470 L394 487" stroke="#bb743d" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
   <text x="380" y="530" fontSize="15" fontWeight="800" fill="#92592e" textAnchor="middle">ENTRADA</text>
  </svg>
  <p className="map-legend">{target?<><span className="map-dot" aria-hidden="true"/> Tu mesa está resaltada en verde. El escenario está al fondo.</>:<>17 mesas · máximo 9 personas por mesa. El plano muestra 8 sillas por mesa; confirma la silla adicional. Mesa 1 protocolar.</>}</p>
 </section>;
}
