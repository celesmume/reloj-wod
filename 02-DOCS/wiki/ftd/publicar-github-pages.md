---
author: Celestino Muñoz Mendoza
branch: main
status: in-progress
---
# Publicar el reloj en GitHub Pages

## Intent
Usar el reloj en el box sin depender del Mac ni de la wifi de casa, con https
(necesario para que el iPhone mantenga la pantalla encendida de forma fiable).

## Scope
**Dentro**
- Repositorio público `celesmume/reloj-wod` con todo el proyecto (decisión del usuario: «camino 1»).
- Publicación automática de la carpeta `web/` en cada push a `main` (GitHub Actions), con las pruebas antes.

**Fuera**
- Dominio propio.
- App instalable offline (PWA).

## Checklist
- [ ] Workflow de Pages que pasa `npm test` y publica `web/` → ejecución en verde en GitHub.
- [ ] Repositorio creado y `main` subido → `gh repo view` lo muestra.
- [ ] La web responde por https → `curl` devuelve 200 en la URL pública.

## Evidence

## Next
Crear el workflow y el repositorio.
