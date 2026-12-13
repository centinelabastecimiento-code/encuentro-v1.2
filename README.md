# CENEVENTOS V7.1 — corrección de altas manuales

Actualización de V7. Conserva el proyecto Vercel, la nómina cifrada y los códigos CEN. No requiere Supabase, Node.js local ni cambios de variables.

## Actualizar
1. En el administrador actual, exportar asistencia como respaldo y guardar en un lugar corporativo autorizado.
2. Descomprimir el ZIP. Abrir GitHub Desktop, seleccionar el repositorio `encuentro-v1.2`, Repository → Show in Explorer.
3. Copiar el contenido de la carpeta del ZIP al repositorio, reemplazar archivos existentes y conservar `.git`. No subir credenciales ni nóminas reales.
4. Revisar cambios, Commit to main, Push origin. Confirmar que el nuevo despliegue de producción en Vercel esté Ready; usar el dominio permanente de producción, no URL de una versión anterior.
5. Conservar `EVENT_ID`, `DATA_SECRET`, `ADMIN_PIN`, `ADMIN_PASSWORD` y las variables de conexión Blob ya operativas. La dependencia `@vercel/blob` se configura en ^2.6.1 para admitir OIDC y lecturas consistentes. Mantener Blob Private.

## Corrección de altas
Las nuevas altas se crean como archivos privados cifrados individuales en `altas-v1/`, sin reescribir `nomina.json`. La nómina original y las asistencias se leen junto con las altas. Los códigos de nuevas altas usan el rango reservado CEN500000000–CEN999999999; los existentes no cambian. No revertir a versiones anteriores después de crear altas: no sabrán leerlas. Las ediciones y reset siguen usando escritura condicional. Si falla, consultar Logs (`alta_admin_error` o `registro_error`, con `causeType`), sin compartir claves ni datos personales. Las lecturas de altas implican operaciones adicionales de Blob; revisar cuota.

## Reset de asistencias
En Administración → Gestionar acreditación → Reset de asistencias. Descargar respaldo CSV y escribir REINICIAR para confirmar. Mantiene toda la nómina, códigos y mesas, incluidas altas manuales. Todos quedan pendientes en un ciclo nuevo. La generación original V6 continúa visible hasta ejecutar el primer reset. No se elimina el histórico de Blob: los ciclos anteriores permanecen en sus rutas originales; la interfaz exporta solo el ciclo vigente y no incorpora recuperación/consulta de ciclos anteriores. No reiniciar durante la acreditación ni después del evento si se necesita conservar el catastro vigente. Usar exclusivamente el despliegue actual (los despliegues antiguos desconocen el nuevo ciclo). Las solicitudes simultáneas al reset pueden requerir reintento.

## Alta manual
Desde acreditación: nombre y empresa, confirma llegada y queda mesa pendiente. Desde Administración → Gestionar acreditación → Agregar participante: nombre, empresa, mesa opcional y casilla para registrar asistencia inmediatamente. Debe existir una nómina inicial. Duplicados por nombre+empresa normalizados no generan nuevo CEN. Si ya existe, el alta no cambia su mesa: editar desde la nómina. El nombre debe tener al menos dos palabras y seis caracteres. Si falla la escritura, revisar el mensaje y el log de alta. La V7.1 evita la operación de reescritura que reportó el error; el motivo subyacente del rechazo de Blob aún no está confirmado en producción.

## Doble acreditación
Al seleccionar una persona ya presente se muestra YA REGISTRADA, fecha y hora de ingreso original (America/Santiago), mesa y plano. Si llegan confirmaciones concurrentes, el archivo de asistencia no se sobrescribe; se devuelve la hora original. La búsqueda pública sigue sin PIN y expone coincidencias de nombres/empresas/mesas y, al seleccionar, estado y hora; usar solo con autorización y supervisión. El PIN administrativo permanece obligatorio.

## Pruebas
`npm test` ejecuta pruebas unitarias, con almacenamiento simulado para concurrencia, reset y altas. Falta compilación real y prueba en Vercel. Antes del evento: exportar respaldo, acreditar ficticias, repetir acreditación, probar alta manual y reset, verificar que las mesas y nómina se conservan y que los KPI pasan a cero. Preferir entorno de pruebas separado; el reset conserva las nuevas filas, incluso ficticias. Plano referencial de 20 mesas, no oficial. No modificar las claves de cifrado.
