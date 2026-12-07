---
author: Celestino Muñoz Mendoza
branch: main
status: done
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
- [x] Workflow de Pages que pasa `npm test` y publica `web/` → ejecución en verde en GitHub.
- [x] Repositorio creado y `main` subido → `gh repo view` lo muestra.
- [x] La web responde por https → `curl` devuelve 200 en la URL pública.

## Evidence
- 2026-12-07 · `gh repo view` → https://github.com/celesmume/reloj-wod, PUBLIC.
- Push inicial fallaba con HTTP 400 (git 2.24 de macOS). Arreglado con `git config http.postBuffer 157286400` solo en este repo.
- Pages activado con `build_type=workflow`, https forzado.
- Ejecución «Publicar reloj» 47838643860 → success (test + deploy). La del push quedó «cancelled» por la regla de concurrencia (esperado).
- `curl` → 200 en /, app.js, core.js, styles.css. Título «Reloj WOD».
- Chrome sin ventana contra la URL pública, móvil e iPad: Tabata DESCANSO 00:06 ronda 1/8, «¡TERMINADO!», For Time «TIEMPO FINAL 02:05 RONDAS 2», sin scroll horizontal. Único error: 404 de favicon.ico → añadidos icon.svg y apple-touch-icon.png.
- Aviso de GitHub: las acciones v4/v5 usan Node 20, que está obsoleto. Hoy funcionan forzadas a Node 24. Sin impacto ahora.

## Next
El usuario prueba https://celesmume.github.io/reloj-wod/ en el box y la añade a la pantalla de inicio.
