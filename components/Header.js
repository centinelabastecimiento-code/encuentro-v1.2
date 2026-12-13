import Link from 'next/link';
import {event} from '../lib/event';
export default function Header(){return <header className="hero"><div className="brand">CENTINELA <span> / ABASTECIMIENTO</span></div><div className="eyebrow">ENCUENTRO 2026 · ANTOFAGASTA</div><h1>{event.title}</h1><p>{event.date} · {event.place}</p><nav><Link href="/registro">Acreditación</Link><Link href="/mapa">Ubicación</Link><Link href="/programa">Programa</Link></nav></header>}
