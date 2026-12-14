# CENEVENTOS V7.4 — distribución de 16 mesas y protocolo protegido

## Corrección para el encuentro del 16 de diciembre

- Mesas 1 a 16; capacidad provisional de 10 lugares por mesa (la captura no confirma número físico de sillas). Configuración en `lib/event.js`, `tableCapacity` y `capacidadesPorMesa`.
- Mesa 1 protocolar: se muestra como reservada, no ofrece cupos y no permite altas ni cambios de integrantes desde edición manual o nuevas cargas. Los integrantes existentes pueden registrar asistencia normalmente. En las recargas, las filas que intenten entrar, salir o cambiar integrantes de la mesa 1 se omiten y se informa su cantidad. Solo la carga inicial de un evento vacío permite establecer protocolo.
- No se eliminan asignaciones históricas, participantes ni asistencias. Las mesas 17 en adelante no se ofrecen; si existen en la nómina anterior aparecen como fuera de distribución y se pueden corregir individualmente.
- La mesa 7 admite hasta 10 asignaciones. Si una recarga supera esa capacidad por personas conservadas del listado anterior, se rechaza; revisa el consolidado y corrige mesas o deja sin mesa a personas no protocolares. No se eliminan filas automáticamente.
- Exporta un CSV de respaldo antes de actualizar. Copia el proyecto completo al repositorio existente en GitHub Desktop, realiza commit y push; no cambies EVENT_ID, DATA_SECRET, credenciales ni Blob. Una vez Ready, vuelve a cargar el mismo Excel de tres columnas.
- 31 pruebas automatizadas aprobadas localmente (incluyen bloqueo de protocolo, recarga y concurrencia simulada). Compilación Next.js y operaciones reales en Vercel pendientes.


Actualización de V7.2. Conserva el proyecto Vercel, la nómina cifrada y los códigos CEN. No requiere Supabase, Node.js local ni cambios de variables.


## Nueva función: actualizar nómina cuantas veces sea necesario

1. Entrar en Administración con el PIN y exportar el CSV de asistencia como respaldo.
2. Abrir la sección **Actualizar nómina**. Seleccionar el Excel `.xlsx` o CSV con `Nombre`, `Empresa`, `Mesa` en la primera fila y los datos en la primera hoja.
3. Presionar **Actualizar nómina**. Se muestra el número de nuevas personas, actualizadas, sin cambios y total final.

La coincidencia usa nombre y empresa, ignorando tildes, mayúsculas y espacios repetidos. Se actualiza la mesa (y presentación del nombre/empresa) de las coincidencias, conservando CEN, origen y hora de acreditación. Las personas nuevas reciben códigos disponibles; la carga no las acredita automáticamente. Las personas ausentes del Excel nuevo **no se eliminan**: es una actualización acumulativa, no un reemplazo destructivo. Si cambias realmente el nombre o la empresa, edita primero desde el panel para que no se cree una identidad nueva. Si necesitas corregir homónimos, hazlo antes de cargar.

Hasta 1.000 filas y 1 MB por archivo, 2.000 personas en total. Mesa numérica obligatoria en el archivo. Se rechazan duplicados y filas inválidas. Para recargas se valida la distribución final en conjunto: no se permite aumentar los excesos de capacidad ni asignar a una mesa no configurada; permite intercambiar mesas y mantener las asignaciones originales que ya excedían los cupos. La primera carga admite inicializar la mesa protocolar y valida los cupos. Las recargas posteriores no alteran esa mesa. Confirmar capacidades reales en `lib/event.js` (referencia provisional: 16 mesas de diez).

No se sobrescribe `nomina.json`. Las nuevas cargas y las ediciones se almacenan como snapshots cifrados de cambios acumulados en `nomina-actualizaciones-v1/`, con escritura exclusiva y bloqueo compartido con las altas manuales. Las asistencias y altas anteriores mantienen sus rutas. No volver a desplegar V7.2 o anterior: no leen las nuevas actualizaciones. Si se produce un error de red después de guardar, reimportar el mismo archivo es idempotente para las identidades sin cambios. No modificar EVENT_ID ni DATA_SECRET. No usar Reset para cargar otro Excel. El administrador debe conservar un respaldo autorizado y verificar el resultado.

## Actualizar
1. En el administrador actual, exportar asistencia como respaldo y guardar en un lugar corporativo autorizado.
2. Descomprimir el ZIP. Abrir GitHub Desktop, seleccionar el repositorio `encuentro-v1.2`, Repository → Show in Explorer.
3. Copiar el contenido de la carpeta del ZIP al repositorio, reemplazar archivos existentes y conservar `.git`. No subir credenciales ni nóminas reales.
4. Revisar cambios, Commit to main, Push origin. Confirmar que el nuevo despliegue de producción en Vercel esté Ready; usar el dominio permanente de producción, no URL de una versión anterior.
5. Conservar `EVENT_ID`, `DATA_SECRET`, `ADMIN_PIN`, `ADMIN_PASSWORD` y las variables de conexión Blob ya operativas. La dependencia `@vercel/blob` se configura en ^2.6.1 para admitir OIDC y lecturas consistentes. Mantener Blob Private.

## Corrección de altas
Las nuevas altas se crean como archivos privados cifrados individuales en `altas-v1/`, sin reescribir `nomina.json`. La nómina original y las asistencias se leen junto con las altas. Los códigos de nuevas altas usan el rango reservado CEN500000000–CEN999999999; los existentes no cambian. No revertir a versiones anteriores después de crear altas: no sabrán leerlas. El reset sigue usando escritura condicional; en V7.4 las ediciones de personas se guardan en snapshots cifrados de cambios. Si falla, consultar Logs (`alta_admin_error` o `registro_error`, con `causeType`), sin compartir claves ni datos personales. Las lecturas de altas implican operaciones adicionales de Blob; revisar cuota.

## Reset de asistencias
En Administración → Gestionar acreditación → Reset de asistencias. Descargar respaldo CSV y escribir REINICIAR para confirmar. Mantiene toda la nómina, códigos y mesas, incluidas altas manuales. Todos quedan pendientes en un ciclo nuevo. La generación original V6 continúa visible hasta ejecutar el primer reset. No se elimina el histórico de Blob: los ciclos anteriores permanecen en sus rutas originales; la interfaz exporta solo el ciclo vigente y no incorpora recuperación/consulta de ciclos anteriores. No reiniciar durante la acreditación ni después del evento si se necesita conservar el catastro vigente. Usar exclusivamente el despliegue actual (los despliegues antiguos desconocen el nuevo ciclo). Las solicitudes simultáneas al reset pueden requerir reintento.

## Alta manual
Desde acreditación: nombre, empresa y mesa opcional con cupos disponibles; confirma llegada. Si no selecciona mesa queda pendiente. Desde Administración → Gestionar acreditación → Agregar participante: nombre, empresa, mesa opcional y casilla para registrar asistencia inmediatamente. Debe existir una nómina inicial. Duplicados por nombre+empresa normalizados no generan nuevo CEN. Si ya existe, el alta no cambia su mesa: editar desde la nómina. El nombre debe tener al menos dos palabras y seis caracteres. Si falla la escritura, revisar el mensaje y el log de alta. La V7.1 evita la operación de reescritura que reportó el error; el motivo subyacente del rechazo de Blob aún no está confirmado en producción.

## Doble acreditación
Al seleccionar una persona ya presente se muestra YA REGISTRADA, fecha y hora de ingreso original (America/Santiago), mesa y ocupación referencial. Si llegan confirmaciones concurrentes, el archivo de asistencia no se sobrescribe; se devuelve la hora original. La búsqueda pública sigue sin PIN y expone coincidencias de nombres/empresas/mesas y, al seleccionar, estado y hora; usar solo con autorización y supervisión. El PIN administrativo permanece obligatorio.

## Pruebas
`npm test` ejecuta pruebas unitarias, con almacenamiento simulado para concurrencia, reset y altas. Falta compilación real y prueba en Vercel. Antes del evento: exportar respaldo, acreditar ficticias, repetir acreditación, probar alta manual y reset, verificar que las mesas y nómina se conservan y que los KPI pasan a cero. Preferir entorno de pruebas separado; el reset conserva las nuevas filas, incluso ficticias. No se muestra plano. Capacidad inicial de referencia provisional: 16 mesas de diez personas. No modificar las claves de cifrado.

## Cupos y vista compacta (V7.2)
- Se muestran diez filas por página, filtros de nombre/empresa, estado y mesa. Los KPI permiten filtrar la nómina, sin duplicar listados. La sección de importación es plegable y permite nuevas cargas.
- No se muestra el plano ni en el portal ni en el administrador. Se conserva el número de mesa, hora de registro y ocupación.
- Las altas públicas y privadas y la edición usan un selector de mesas. Las mesas llenas no permiten nuevas asignaciones. Se permite dejar la mesa pendiente. Los cupos descuentan todas las asignaciones, aunque la persona no haya llegado. En el administrador se distingue cuántas asistieron.
- Se asumieron 16 mesas de 10 personas (160 lugares nominales, 150 en mesas no protocolares). Confirma la capacidad real antes de usarlo. Si difiere, ajusta `lib/event.js`: `tableCapacity` para el valor general, `capacidadesPorMesa` para excepciones (por ejemplo `{2:9, 7:10}`), y `length:16` para el total de mesas. Las mesas de la nómina fuera del rango configurado se muestran sin capacidad y no se ofrecen para nuevas asignaciones. Las asignaciones históricas se conservan incluso si superan la capacidad; no se permite aumentar el exceso.
- Las nuevas asignaciones se verifican en el servidor con un bloqueo de creación exclusiva de Blob. Las pruebas de concurrencia usan almacenamiento simulado: validar en Vercel que dos altas disputando el último asiento no lo sobreocupen. Las acreditaciones de personas con mesa existente no adquieren este bloqueo.
- Si una función termina abruptamente puede quedar un bloqueo huérfano: se rechazan altas, cambios de mesa e importaciones mientras esté bloqueado; la acreditación de personas existentes sigue disponible. Solo TI/administrador del almacenamiento, después de detener la acreditación y comprobar que no hay asignaciones en ejecución, debe revisar el archivo `ceneventos/<EVENT_ID>/control/asignacion-mesas.lock.json`; si es huérfano, eliminar exclusivamente ese bloqueo. No eliminar nómina ni asistencias.
- El selector público muestra cantidades agregadas. La búsqueda sigue sin PIN, así que requiere autorización corporativa y supervisión.
- Exporta respaldo antes de actualizar y no cambies los secretos ni el EVENT_ID. No hace falta volver a importar. Evita usar despliegues antiguos en paralelo (no conocen el bloqueo de cupos).
- Pruebas realizadas en entorno local: 28 pruebas aprobadas (incluida integración con Blob simulado) y análisis sintáctico de 41 archivos JS/MJS. No se realizó compilación de Next.js ni prueba contra tu Blob de producción.
