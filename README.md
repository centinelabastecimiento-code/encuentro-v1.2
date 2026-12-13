# CENEVENTOS V5.0

Cambios principales respecto de V4:

- Se eliminó el PIN del flujo público de acreditación.
- La búsqueda ahora es predictiva: puedes escribir nombre o empresa y aparecen coincidencias.
- Se agregó el logo de Centinela en la vista pública y de administrador.
- Si la participante no aparece, se puede agregar desde el mismo portal público.
- Al confirmar asistencia se muestra: nombre, estado (OK/APROBADA o INSCRITA), mesa asignada y un mapa con la ubicación de la mesa.
- En el panel administrador se agregaron KPI de inscritas, asistieron, no asistieron y porcentaje de asistencia.
- El administrador ahora tiene una ficha rápida por participante con ubicación de mesa y mapa destacado.
- Se agregaron listas rápidas de “Asistieron” y “No asistieron”.

## Cómo actualizar

1. Descomprime este proyecto.
2. Abre tu repositorio local en GitHub Desktop (`encuentro-v1.2`).
3. Reemplaza los archivos existentes por esta versión, sin borrar la carpeta `.git`.
4. Haz commit y push.
5. Vercel desplegará la nueva versión automáticamente.

## Variables

Mantén las mismas variables de Vercel que ya tenías:

- `ADMIN_PASSWORD`
- `DATA_SECRET`
- `BLOB_READ_WRITE_TOKEN`
- `EVENT_ID`

## Nota importante

Eliminar el PIN hace que la búsqueda de nombres sea más rápida, pero también expone más la nómina a cualquiera que tenga acceso al enlace. Para reducir esto, la API devuelve un máximo de 8 coincidencias por búsqueda. Aun así, conviene usar el enlace solo en el contexto del evento.

## Rutas

- `/` o `/registro`: acreditación pública
- `/admin`: administración privada

# Actualización V6: acceso visible a Administración

La página de acreditación incluye un botón Administración al final. Las participantes no necesitan PIN. El administrador ingresa un PIN privado de exactamente seis números, con ceros iniciales permitidos.

En Vercel > Settings > Environment Variables, agrega `ADMIN_PIN` (solo seis números aleatorios, no una fecha ni 123456). Conserva `ADMIN_PASSWORD` (secreto independiente de al menos 24 caracteres), `DATA_SECRET`, `EVENT_ID` y `BLOB_READ_WRITE_TOKEN`. No uses `NEXT_PUBLIC_` para los secretos. El antiguo `EVENT_PIN` no se usa.

El PIN se valida exclusivamente en el servidor. Las rutas de administración requieren una sesión firmada que caduca tras dos horas. El límite global es de diez intentos de acceso por ventana de cinco minutos, compartido por todos los administradores. El contador se guarda en Blob privado mediante escritura condicional; si el almacenamiento falla, el acceso se rechaza. Un tercero podría agotar el límite temporal; para uso real se recomienda añadir protección contra abuso mediante controles de Vercel autorizados por TI. Cerrar sesión elimina la sesión del navegador; cambiar ADMIN_PIN o ADMIN_PASSWORD e implementar el despliegue invalida los tokens anteriores de la nueva versión. No conservar despliegues anteriores accesibles sin revisar su seguridad.

Sube primero la nueva variable, copia los archivos V6 en el repositorio local sin borrar .git, haz commit y push. Si no se despliega automáticamente, ejecuta Redeploy. No se requiere Node.js local ni crear otro Blob. Comprueba el acceso con PIN correcto e incorrecto y las API sin sesión, usando datos ficticios. La nómina y asistencias previas se mantienen si se conservan las variables de almacenamiento y evento.

Pruebas: ocho pruebas unitarias aprobadas; no se ha probado la compilación Next.js completa, el contador concurrente con Blob real ni el despliegue. El plano sigue siendo referencial y la búsqueda pública sin PIN permite consultar coincidencias de la nómina y acreditar a otras personas; requiere supervisión y autorización corporativa.
