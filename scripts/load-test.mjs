const [base,admin,n='100']=process.argv.slice(2);
if(!base||!admin)throw Error('Uso: npm run test:load -- URL ADMIN_PIN 100');
const root=base.replace(/\/$/,'');
const login=await fetch(root+'/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pin:admin})});if(!login.ok)throw Error('Login rechazado');const {token}=await login.json();
const r=await fetch(root+'/api/admin',{headers:{Authorization:`Bearer ${token}`}});
if(!r.ok)throw Error('Admin rechazado');
const d=await r.json();
if(!d.evento.endsWith('-prueba'))throw Error('Solo eventos de prueba');
const rows=d.participantes.slice(0,Number(n));
if(!rows.length)throw Error('Importa la nómina ficticia primero');
async function post(accion,fields){const r=await fetch(root+'/api/registro',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accion,...fields})});if(!r.ok)throw Error(String(r.status));return r.json();}
async function send(p){const s=await post('buscar',{nombre:p.nombre,empresa:p.empresa});const m=s.coincidencias.find(x=>x.nombre===p.nombre&&x.empresa===p.empresa);if(!m)throw Error('No encontrado');return (await post('confirmar',{seleccion:m.seleccion})).participante.fecha_hora;}
const all=await Promise.allSettled(rows.map(send));
const success=all.filter(x=>x.status==='fulfilled');
const dup=await Promise.allSettled([send(rows[0]),send(rows[0])]);
const stable=dup.every(x=>x.status==='fulfilled')&&dup[0].value===dup[1].value&&all[0].status==='fulfilled'&&all[0].value===dup[0].value;
console.log({solicitudes:rows.length,exitos:success.length,errores:rows.length-success.length,horaOriginalConservada:stable});
if(success.length!==rows.length||!stable)process.exitCode=1;
