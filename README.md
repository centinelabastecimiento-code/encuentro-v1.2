# CENEVENTOS V7.7 – Ubicación de mesa al acreditar

## Actualización desde V7.6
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
- Se comprueba la capacidad del conjunto activo antes de guardar; las mesas generales tienen 10 cupos operativos en las mesas 2–16 y 8 en la mesa 17. Si hay exceso real por altas manuales conservadas, corrige la distribución o retira las altas erróneas desde Administración. El plano del 15/12 muestra 17 mesas y 8 sillas físicas por mesa. Se conservan los límites operativos anteriores de 10 para las mesas 1–16 y se añade la 17 con 8; confirmar y reconciliar los cupos reales antes del evento.
- Una modificación de nombre o empresa que no coincide con la identidad anterior puede crear una persona nueva. Si necesitas conservar el código y asistencia, corrige primero la identidad desde Editar. Las altas manuales previas también deben revisarse si cambió su identidad.

## Eliminar / restaurar
En Administración → Nómina y asistencia, busca la persona y pulsa Eliminar. Confirma la acción. Se retira de búsqueda pública, KPI, exportación activa y cupos; no se destruyen sus datos ni asistencias. Mesa 1 está protegida. La sección visible de histórico, su exportación y el botón de restauración se retiraron del administrador por solicitud. El archivo privado se conserva y la exportación normal incluye la nómina activa. Si la persona sigue en un Excel que se vuelve a importar, se reactivará. Retírala también del Excel oficial si fue un error.

## Persistencia
La nómina base, altas independientes y snapshots de cambios se conservan cifrados en Blob privado. Las bajas son lógicas, con fecha y motivo, y el código no se reutiliza. Las asistencias no se borran. Los registros de ciclos anteriores a un Reset permanecen en Blob, pero esta interfaz exporta solo las horas del ciclo actual, no un informe consolidado de todos los resets. Respalda el CSV antes de cada reset. No se modifica la configuración de autenticación. La acreditación pública sin PIN sigue permitiendo consultar coincidencias de nombres; requiere autorización y supervisión presencial.

## Validación
`npm test`: 34 pruebas de la lógica existente y la distribución actual, incluyendo la situación de 11 asignaciones antiguas en Mesa 13 y 9 en el Excel nuevo, archivo de dos personas, preservación de manuales y protocolo, restauración y almacenamiento simulado. Se verificó sintaxis JS/JSX con el parser de TypeScript. Compilación Next.js y funcionamiento real de Blob pendientes de comprobar en Vercel. Prueba primero en un evento separado con datos ficticios. No cambies DATA_SECRET ni EVENT_ID del evento existente.

## Cambios V7.7
- La confirmación pública muestra el número de la mesa y el plano actual con esa mesa destacada, tanto para primeras asistencias como para personas ya registradas.
- Plano redibujado con las cuatro filas de la imagen entregada (3–2–1–4–5; 6–7–8–9; 10–11–12–13; 14–15–16–17), escenario y entrada. No se representan sillas para no confundir capacidad física con los cupos del sistema.
- Sin mesa: se muestra una indicación de consultar con el equipo organizador. Si una mesa antigua queda fuera del plano, se indica consultar a acreditación.
- La mesa 17 se habilita también en el selector y en la ocupación. La mesa 1 sigue protegida.
- El administrador permanece compacto, sin plano de ubicación. No se modifican las rutas de almacenamiento, los códigos CEN ni las asistencias.
- Antes de publicar, exporta respaldo y confirma las sillas físicas: 17 × 8 en el plano no equivale a los cupos operativos previos.
