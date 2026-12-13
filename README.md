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
