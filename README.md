# CENEVENTOS V7 — reset y altas manuales

Actualización de V6. Conserva el proyecto Vercel, la nómina cifrada y los códigos CEN. No requiere Supabase, Node.js local ni cambios de variables.

## Actualizar
1. En el administrador actual, exportar asistencia como respaldo y guardar en un lugar corporativo autorizado.
2. Descomprimir el ZIP. Abrir GitHub Desktop, seleccionar el repositorio `encuentro-v1.2`, Repository → Show in Explorer.
3. Copiar el contenido de la carpeta del ZIP al repositorio, reemplazar archivos existentes y conservar `.git`. No subir credenciales ni nóminas reales.
4. Revisar cambios, Commit to main, Push origin. Confirmar que el nuevo despliegue de producción en Vercel esté Ready; usar el dominio permanente de producción, no URL de una versión anterior.
5. Conservar `EVENT_ID`, `DATA_SECRET`, `ADMIN_PIN`, `ADMIN_PASSWORD` y las variables de conexión Blob ya operativas. La dependencia `@vercel/blob` se configura en ^2.4.0 para admitir OIDC. Mantener Blob Private.

## Reset de asistencias
En Administración → Gestionar acreditación → Reset de asistencias. Descargar respaldo CSV y escribir REINICIAR para confirmar. Mantiene toda la nómina, códigos y mesas, incluidas altas manuales. Todos quedan pendientes en un ciclo nuevo. La generación original V6 continúa visible hasta ejecutar el primer reset. No se elimina el histórico de Blob: los ciclos anteriores permanecen en sus rutas originales; la interfaz exporta solo el ciclo vigente y no incorpora recuperación/consulta de ciclos anteriores. No reiniciar durante la acreditación ni después del evento si se necesita conservar el catastro vigente. Usar exclusivamente el despliegue actual (los despliegues antiguos desconocen el nuevo ciclo). Las solicitudes simultáneas al reset pueden requerir reintento.

## Alta manual
Desde acreditación: nombre y empresa, confirma llegada y queda mesa pendiente. Desde Administración → Gestionar acreditación → Agregar participante: nombre, empresa, mesa opcional y casilla para registrar asistencia inmediatamente. Debe existir una nómina inicial. Duplicados por nombre+empresa normalizados no generan nuevo CEN. Si ya existe, el alta no cambia su mesa: editar desde la nómina. El nombre debe tener al menos dos palabras y seis caracteres. Si falla la escritura, revisar el mensaje y el log de alta. No se ha confirmado la causa del fallo original de altas en producción.

## Doble acreditación
Al seleccionar una persona ya presente se muestra YA REGISTRADA, fecha y hora de ingreso original (America/Santiago), mesa y plano. Si llegan confirmaciones concurrentes, el archivo de asistencia no se sobrescribe; se devuelve la hora original. La búsqueda pública sigue sin PIN y expone coincidencias de nombres/empresas/mesas y, al seleccionar, estado y hora; usar solo con autorización y supervisión. El PIN administrativo permanece obligatorio.

## Pruebas
`npm test` ejecuta pruebas unitarias, con almacenamiento simulado para concurrencia, reset y altas. Falta compilación real y prueba en Vercel. Antes del evento: exportar respaldo, acreditar ficticias, repetir acreditación, probar alta manual y reset, verificar que las mesas y nómina se conservan y que los KPI pasan a cero. Preferir entorno de pruebas separado; el reset conserva las nuevas filas, incluso ficticias. Plano referencial de 20 mesas, no oficial. No modificar las claves de cifrado.
