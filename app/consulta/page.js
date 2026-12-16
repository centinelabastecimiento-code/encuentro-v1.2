'use client';
import {useState,useEffect} from 'react';
import Link from 'next/link';
import Salon from '../../components/Salon';
import {event} from '../../lib/event';
export default function Consulta(){
 const [query,Q]=useState(''),[rows,R]=useState([]),[selected,S]=useState(null),[loading,L]=useState(false),[error,E]=useState('');
 const ready=query.trim().length>=3;
 useEffect(()=>{
  if(!ready||selected){L(false);return;}
  const controller=new AbortController();let active=true;L(true);
  const timer=setTimeout(async()=>{try{
   const r=await fetch('/api/consulta',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({query}),signal:controller.signal});
   const data=await r.json();if(!r.ok)throw Error(data.error||'Error de consulta.');if(active){R(data.coincidencias||[]);E('');}
  }catch(e){if(active&&e.name!=='AbortError'){R([]);E(e.message);}}finally{if(active)L(false);}},300);
  return()=>{active=false;clearTimeout(timer);controller.abort();};
 },[query,ready,selected]);
 function reset(){Q('');R([]);S(null);E('');L(false);}
 return <div className="accreditation"><header className="hero compact"><div className="hero-top"><img src="/logo-centinela.webp" alt="Minera Centinela" className="hero-logo"/><div><div className="eyebrow">ENCUENTRO 2026 · ANTOFAGASTA</div><h1>Consulta de mesas</h1><p>{event.place} · {event.date}</p></div></div></header>
 <div className="quick-links"><Link className="button secondary" href="/registro">← Volver a acreditación</Link><Link className="button secondary" href="/mapa">Ver mapa general</Link></div>
 <section className="card check-card"><div className="eyebrow">UBICACIÓN DE PARTICIPANTES</div>
 {selected?<><h2 className="center">{selected.nombre}</h2><p className="center">{selected.empresa}</p>{selected.mesa?<><div className="tableNumber"><span>MESA ASIGNADA</span><strong>{String(selected.mesa).padStart(2,'0')}</strong></div><Salon mesa={selected.mesa}/></>:<p className="notice">Mesa por asignar. Consulta a acreditación.</p>}<button type="button" className="wide" onClick={reset}>Buscar otra persona</button></>:<><h2>Encuentra la mesa de cualquier participante</h2><p>Ejecutivos, protocolo e invitadas. No se requiere PIN ni se registra asistencia.</p><label>Nombre o empresa<input value={query} maxLength={120} autoComplete="off" placeholder="Ej. Juanita Pérez o AMSA" onChange={e=>{Q(e.target.value);R([]);E('');L(e.target.value.trim().length>=3);}}/></label><div className="search-results" aria-live="polite">{!ready?<p className="small">Escribe al menos 3 caracteres.</p>:loading?<p className="small">Buscando…</p>:error?<p className="error">{error}</p>:rows.length?rows.map((p,i)=><button key={`${p.nombre}-${p.empresa}-${i}`} type="button" className="secondary result" onClick={()=>S(p)}><span><strong>{p.nombre}</strong><small>{p.empresa}</small></span><strong>{p.mesa?`Mesa ${String(p.mesa).padStart(2,'0')}`:'Por asignar'}</strong></button>):<p className="notice">No encontramos coincidencias. Prueba con otro nombre o empresa.</p>}</div>{rows.length===8&&<p className="small">Mostrando hasta 8 resultados. Escribe más letras para afinar.</p>}</>}
 <p className="small privacy-note">Esta consulta solo muestra la ubicación asignada. Para registrar asistencia, vuelve a Acreditación.</p></section></div>;
}
