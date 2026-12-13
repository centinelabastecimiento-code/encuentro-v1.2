import Header from '../../components/Header';
import {event} from '../../lib/event';
export default function Programa(){return <><Header/><section className="card"><h2>Programa general</h2><p>{event.date}</p><strong>{event.time}</strong><p>Encuentro de Mujeres Empresas Colaboradoras</p><p className="notice">Agenda detallada pendiente de confirmación por el equipo organizador.</p></section></>}
