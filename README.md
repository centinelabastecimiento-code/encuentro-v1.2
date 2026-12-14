# CENEVENTOS V7.5 – Nómina oficial y eliminación de participantes

## Actualización desde V7.4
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
- Se comprueba la capacidad del conjunto activo antes de guardar; las mesas generales no pueden superar 10 asignaciones. Si hay exceso real por altas manuales conservadas, corrige la distribución o retira las altas erróneas desde Administración. Configuración física provisional: 16 mesas, 10 sillas por mesa; confirmar con hotel.
- Una modificación de nombre o empresa que no coincide con la identidad anterior puede crear una persona nueva. Si necesitas conservar el código y asistencia, corrige primero la identidad desde Editar. Las altas manuales previas también deben revisarse si cambió su identidad.

## Eliminar / restaurar
En Administración → Nómina y asistencia, busca la persona y pulsa Eliminar. Confirma la acción. Se retira de búsqueda pública, KPI, exportación activa y cupos; no se destruyen sus datos ni asistencias. Mesa 1 está protegida. En Histórico de participantes retiradas puedes exportar un CSV de las personas activas y archivadas, con su estado y hora del ciclo actual. Puedes restaurar a una persona si su mesa tiene espacio; conservará su asistencia previa del ciclo actual. Si la persona sigue en un Excel que se vuelve a importar, se reactivará. Retírala también del Excel oficial si fue un error.

## Persistencia
La nómina base, altas independientes y snapshots de cambios se conservan cifrados en Blob privado. Las bajas son lógicas, con fecha y motivo, y el código no se reutiliza. Las asistencias no se borran. Los registros de ciclos anteriores a un Reset permanecen en Blob, pero esta interfaz exporta solo las horas del ciclo actual, no un informe consolidado de todos los resets. Respalda el CSV antes de cada reset. No se modifica la configuración de autenticación. La acreditación pública sin PIN sigue permitiendo consultar coincidencias de nombres; requiere autorización y supervisión presencial.

## Validación
`npm test`: 32 pruebas aprobadas, incluyendo la situación de 11 asignaciones antiguas en Mesa 13 y 9 en el Excel nuevo, archivo de dos personas, preservación de manuales y protocolo, restauración y almacenamiento simulado. Se verificó sintaxis JS/JSX. Compilación Next.js y funcionamiento real de Blob pendientes de comprobar en Vercel. Prueba primero en un evento separado con datos ficticios. No cambies DATA_SECRET ni EVENT_ID del evento existente.
