import Header from '../../components/Header';
import Salon from '../../components/Salon';
import {event} from '../../lib/event';
export default function Mapa(){return <><Header/><section className="card"><h2>{event.place}</h2><p>{event.date} · {event.time}</p><a className="button" href={event.maps} target="_blank" rel="noreferrer">Cómo llegar ↗</a></section><Salon/></>}
