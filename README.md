# V8.2 — acceso de emergencia

Si el PIN normal devuelve ADMIN_STORAGE o ADMIN_LIMIT, abre Administración → Acceso de emergencia. Ingresa el PIN de seis números y el ADMIN_PASSWORD largo (mínimo 24 caracteres, aleatorio) ya configurado en Vercel. El acceso normal conserva su límite persistente. El acceso de respaldo exige ambas credenciales y no consulta el archivo de intentos. No uses DATA_SECRET como contraseña. No se altera la nómina, las asistencias, el ciclo ni las variables de entorno. Si Blob completo no responde, el panel no podrá cargar datos aunque la autenticación funcione. En ese caso registra llegadas manualmente en la nómina local hasta recuperar el servicio. No pulses Reset ni reimportes durante el incidente.

Para actualizar desde V8.1, puedes reemplazar solo app/admin/page.js, app/api/admin/login/route.js y lib/admin-auth.js, o el ZIP completo.

# CENEVENTOS V8.1 – Corrección de acceso administrador

Actualiza copiando esta carpeta sobre el repositorio existente (conserva `.git`), Commit to main y Push origin. Espera Ready y abre el dominio de producción. Mantén las variables existentes, especialmente DATA_SECRET, EVENT_ID y la conexión Blob. No se debe usar Reset ni volver a importar para esta corrección.

- El PIN sigue siendo el mismo ADMIN_PIN de seis dígitos. Se toleran espacios exteriores en la variable. No hay PIN predeterminado ni acceso sin PIN.
- ADMIN_PASSWORD sigue siendo el secreto preferido. Si falta o no cumple la longitud mínima, se deriva una clave de sesión separada mediante HMAC a partir del DATA_SECRET existente (mínimo 32 caracteres). No se cambia el cifrado de la nómina.
- El control persistente de intentos usa archivos nuevos por cada intento, sin sobrescribir. Máximo global de diez intentos por ventana de cinco minutos, con bloqueo seguro si Blob falla. El cambio de formato deja de contar los intentos del formato anterior.
- Se distinguen errores de configuración, PIN incorrecto, límite de intentos, Blob y carga del panel. No se registran claves ni PIN en logs.
- Si aún falla, revisa el mensaje específico del formulario y el despliegue de producción. No elimines Blob ni cambies DATA_SECRET.
- 42 pruebas automatizadas aprobadas en entorno local con almacenamiento simulado. Compilación Next.js y conexión a Vercel real pendientes.

## Funcionalidades conservadas de V8.0



## Actualización desde V7.9
1. Desde Administración, exporta un respaldo CSV de la asistencia actual.
2. Descomprime el ZIP. En GitHub Desktop selecciona `encuentro-v1.2` y Repository → Show in Explorer.
3. Copia el contenido de esta carpeta sobre el repositorio. No borres `.git` ni subas credenciales o nóminas reales a GitHub.
4. Commit to main y Push origin. Espera a que Vercel indique Ready; abre el dominio de producción.
5. Conserva todas las variables y el mismo almacén Blob privado: `EVENT_ID`, `DATA_SECRET`, `ADMIN_PIN`, `ADMIN_PASSWORD` y la conexión Blob (OIDC o token anterior). No uses Reset para actualizar nómina.

## Nómina oficial
- Excel XLSX o CSV, primera hoja, encabezados Nombre, Empresa, Mesa. Mesa numérica. El archivo debe contener la **nómina completa**, no solo las modificaciones ni una mesa filtrada.
- Cada importación reemplaza **toda la nómina activa**, sin excepciones: mesa 1, mesas 2 a 17 y altas manuales. Quienes no aparezcan en el nuevo Excel se archivan y dejan de ocupar cupos. No se borran archivos históricos ni asistencias.
- El archivo determina Nombre, Empresa y Mesa de las personas activas. Coincidencias por nombre y empresa normalizados conservan el código CEN y la hora de asistencia. Nuevas personas reciben un código nuevo. Una cuarta columna opcional Tipo invitado permite actualizar categorías; si no se incluye, se conserva la categoría anterior.
- Mesa 1 sigue identificada como protocolar, pero Administración puede agregar, editar, mover, eliminar o reactivar sus integrantes según los cupos disponibles. El formulario público no ofrece ni admite asignaciones nuevas a Mesa 1.
- Si una persona archivada vuelve a aparecer en el Excel, se reactiva con su código y asistencia original del ciclo actual.
- Límite operativo: 17 mesas de hasta 9 asignaciones, 153 en total (144 generales y 9 de protocolo). El plano original muestra 8 sillas por mesa; confirma la disponibilidad de una novena silla cuando corresponda. No se eliminan ni mueven automáticamente asignaciones previas: se muestran los excesos en Administración y se bloquean nuevas asignaciones a mesas llenas. La recarga de la nómina oficial exige corregir los excesos de todas las mesas, incluida la 1, antes de guardar.
- Una modificación de nombre o empresa que no coincide con la identidad anterior puede crear una persona nueva. Si necesitas conservar el código y asistencia, corrige primero la identidad desde Editar. Las altas manuales previas deben estar en el último Excel si se desea mantenerlas activas.

## Eliminar / restaurar
En Administración → Nómina y asistencia, busca la persona y pulsa Eliminar. Confirma la acción. Se retira de búsqueda pública, KPI, exportación activa y cupos; no se destruyen sus datos ni asistencias. Mesa 1 también puede editarse o eliminarse desde Administración. La sección visible de histórico, su exportación y el botón de restauración se retiraron del administrador por solicitud. El archivo privado se conserva y la exportación normal incluye la nómina activa. Si la persona sigue en un Excel que se vuelve a importar, se reactivará. Retírala también del Excel oficial si fue un error.

## Persistencia
La nómina base, altas independientes y snapshots de cambios se conservan cifrados en Blob privado. Las bajas son lógicas, con fecha y motivo, y el código no se reutiliza. Las asistencias no se borran. Los registros de ciclos anteriores a un Reset permanecen en Blob, pero esta interfaz exporta solo las horas del ciclo actual, no un informe consolidado de todos los resets. Respalda el CSV antes de cada reset. La configuración de autenticación V8.1 se explica arriba. La acreditación pública sin PIN sigue permitiendo consultar coincidencias de nombres; requiere autorización y supervisión presencial.

## Cambios V7.9
- Botón Ver mapa de distribución en la pantalla principal, con vista exclusiva del plano, sin datos personales. Conserva las cuatro filas del plano, escenario, entrada y ocho sillas por mesa. La confirmación individual sigue destacando la mesa asignada.
- Acceso público Buscar mi mesa desde la pantalla principal, en /consulta, sin PIN y sin registrar asistencia. Busca a cualquier persona activa por nombre o empresa (mínimo 3 caracteres, máximo 8 resultados). Muestra únicamente nombre, empresa y mesa, con mapa destacado al seleccionar. La consulta administrativa por categorías se conserva. No se necesita reclasificar ni recargar la nómina. La consulta pública permite a terceros averiguar nombres, empresas y mesas; no es una medida de autenticación ni limita de forma robusta la enumeración. Utilizar solo con autorización corporativa.
- El Excel de tres columnas (Nombre, Empresa, Mesa) sigue siendo válido. Para identificar ejecutivos, en Administración elige Todas las personas, busca a cada ejecutivo y edita Tipo invitado a Ejecutivo; también puedes agregar una cuarta columna opcional Tipo invitado al Excel completo (Ejecutivo, Invitada, Empleabilidad, Back Up u Otro). Internamente se conserva en el campo cargo existente. No incluyas simultáneamente Cargo y Tipo invitado. Una recarga de tres columnas conserva las categorías existentes. Protocolo se identifica por Mesa 1; sus integrantes se actualizan como los demás. No se supone que todas las personas de AMSA sean ejecutivos.
- La nómina oficial se mantiene como antes: no se importa un Excel parcial para clasificar ejecutivos. No es necesario recargar si prefieres clasificar individualmente. No se modifica ningún dato por visitar el mapa o buscar en el directorio.
- Se conserva el administrador compacto, sin mapa permanente; el mapa general abre aparte y el individual solo se abre a petición.

## Validación
38 pruebas automatizadas aprobadas, incluyendo reemplazo íntegro de nómina, actualización de protocolo, altas administrativas en mesa 1, conservación de asistencia y capacidad de nueve en almacenamiento simulado. La compilación completa y la conexión al Vercel real no se han probado aquí. Exporta un CSV antes de actualizar; después revisa las advertencias de mesas que superen nueve lugares y comprueba la acreditación en un entorno de pruebas. No cambies las variables ni reinicies asistencia para actualizar.
