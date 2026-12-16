# CENEVENTOS V7.10 – Administración simplificada

## Actualización desde V7.9
1. Desde Administración, exporta un respaldo CSV de la asistencia actual.
2. Descomprime el ZIP. En GitHub Desktop selecciona `encuentro-v1.2` y Repository → Show in Explorer.
3. Copia el contenido de esta carpeta sobre el repositorio. No borres `.git` ni subas credenciales o nóminas reales a GitHub.
4. Commit to main y Push origin. Espera a que Vercel indique Ready; abre el dominio de producción.
5. Conserva todas las variables y el mismo almacén Blob privado: `EVENT_ID`, `DATA_SECRET`, `ADMIN_PIN`, `ADMIN_PASSWORD` y la conexión Blob (OIDC o token anterior). No uses Reset para actualizar nómina.

## Nómina oficial
- Excel XLSX o CSV, primera hoja, encabezados Nombre, Empresa, Mesa. Mesa numérica. El archivo debe contener la **nómina completa**, no solo las modificaciones ni una mesa filtrada.
- La primera importación carga todas las mesas. En recargas, Mesa 1 protocolar se mantiene sin cambios (no se añaden, editan ni retiran integrantes).
- Para las demás mesas, la recarga conserva los códigos CEN de coincidencias por nombre y empresa (normalizados), cambia sus mesas, incorpora nuevas personas y archiva las personas importadas que ya no estén en el archivo. Las altas de origen manual/adicional activas se mantienen aunque no aparezcan en Excel. Si una fila aparece con mesa 1 y no pertenecía a protocolo, se omite esa modificación; si ya estaba activa, conserva su asignación.
- Si una persona archivada vuelve a aparecer en el Excel, se reactiva con su código y asistencia original del ciclo actual.
- Límite operativo: 17 mesas de hasta 9 asignaciones, 153 en total (144 generales y 9 de protocolo). El plano original muestra 8 sillas por mesa; confirma la disponibilidad de una novena silla cuando corresponda. No se eliminan ni mueven automáticamente asignaciones previas: se muestran los excesos en Administración y se bloquean nuevas asignaciones a mesas llenas. La recarga de la nómina oficial exige corregir los excesos de las mesas generales antes de guardar.
- Una modificación de nombre o empresa que no coincide con la identidad anterior puede crear una persona nueva. Si necesitas conservar el código y asistencia, corrige primero la identidad desde Editar. Las altas manuales previas también deben revisarse si cambió su identidad.

## Eliminar / restaurar
En Administración → Nómina y asistencia, busca la persona y pulsa Eliminar. Confirma la acción. Se retira de búsqueda pública, KPI, exportación activa y cupos; no se destruyen sus datos ni asistencias. Mesa 1 está protegida. La sección visible de histórico, su exportación y el botón de restauración se retiraron del administrador por solicitud. El archivo privado se conserva y la exportación normal incluye la nómina activa. Si la persona sigue en un Excel que se vuelve a importar, se reactivará. Retírala también del Excel oficial si fue un error.

## Persistencia
La nómina base, altas independientes y snapshots de cambios se conservan cifrados en Blob privado. Las bajas son lógicas, con fecha y motivo, y el código no se reutiliza. Las asistencias no se borran. Los registros de ciclos anteriores a un Reset permanecen en Blob, pero esta interfaz exporta solo las horas del ciclo actual, no un informe consolidado de todos los resets. Respalda el CSV antes de cada reset. No se modifica la configuración de autenticación. La acreditación pública sin PIN sigue permitiendo consultar coincidencias de nombres; requiere autorización y supervisión presencial.

## Cambios V7.10
- Se retira por completo de Administración la tarjeta Consulta rápida / Mesas de ejecutivos y protocolo y su botón de acceso. Se mantienen la nómina, filtros, edición, ocupación, mapa y buscador público.
- Botón Ver mapa de distribución en la pantalla principal, con vista exclusiva del plano, sin datos personales. Conserva las cuatro filas del plano, escenario, entrada y ocho sillas por mesa. La confirmación individual sigue destacando la mesa asignada.
- Acceso público Buscar mi mesa desde la pantalla principal, en /consulta, sin PIN y sin registrar asistencia. Busca a cualquier persona activa por nombre o empresa (mínimo 3 caracteres, máximo 8 resultados). Muestra únicamente nombre, empresa y mesa, con mapa destacado al seleccionar. No se necesita reclasificar ni recargar la nómina. La consulta pública permite a terceros averiguar nombres, empresas y mesas; no es una medida de autenticación ni limita de forma robusta la enumeración. Utilizar solo con autorización corporativa.
- El Excel de tres columnas (Nombre, Empresa, Mesa) sigue siendo válido. Para identificar ejecutivos, en Administración → Nómina y asistencia, busca a cada ejecutivo y edita Tipo invitado a Ejecutivo; también puedes agregar una cuarta columna opcional Tipo invitado al Excel completo (Ejecutivo, Invitada, Empleabilidad, Back Up u Otro). Internamente se conserva en el campo cargo existente. No incluyas simultáneamente Cargo y Tipo invitado. Una recarga de tres columnas conserva las categorías existentes. Protocolo se identifica por Mesa 1, sin modificar a sus integrantes. No se supone que todas las personas de AMSA sean ejecutivos.
- La nómina oficial se mantiene como antes: no se importa un Excel parcial para clasificar ejecutivos. No es necesario recargar si prefieres clasificar individualmente. No se modifica ningún dato por visitar el mapa o usar el buscador público.
- Se conserva el administrador compacto, sin mapa permanente; el mapa general abre aparte y el individual solo se abre a petición.

## Validación
38 pruebas automatizadas aprobadas, incluyendo persistencia simulada, clasificación, conservación de categorías, capacidad de nueve y bloqueo de última silla. La compilación completa y la conexión al Vercel real no se han probado aquí. Exporta un CSV antes de actualizar; después revisa las advertencias de mesas que superen nueve lugares y comprueba la acreditación en un entorno de pruebas. No cambies las variables ni reinicies asistencia para actualizar.
