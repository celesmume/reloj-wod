---
author: Celestino Muñoz Mendoza
branch: main
status: done
---
# Reloj CrossFit — versión 1

## Intent
Web de reloj para entrenos de CrossFit, usable en el box desde un móvil o un iPad en horizontal.
Sustituye al reloj de pared: números enormes, pitidos y sin que la pantalla se apague.

## Scope
**Dentro**
- Modos: AMRAP, EMOM, For Time, Tabata, cada uno con sus ajustes.
- Cuenta atrás de 10 s antes de empezar.
- Pitidos: 3-2-1 al final de cada tramo y pitido largo en cada cambio.
- Pantalla de reloj: números grandes, ronda actual, fase (trabajo / descanso) con color, barra de progreso.
- Pausa, reanudar, reiniciar, salir. AMRAP: contador de rondas con un toque. For Time: botón «Terminar».
- Mantener la pantalla encendida (Wake Lock) y pantalla completa donde el navegador lo permita.
- Diseño para móvil e iPad en horizontal. Oscuro y de alto contraste.
- Recordar los últimos ajustes de cada modo en el propio dispositivo.

**Fuera (por ahora)**
- Publicarla en internet (siguiente paso tras la v1).
- Cuentas de usuario, historial de entrenos, WODs guardados.
- Modo vertical optimizado (se muestra aviso de girar).

## Checklist
- [x] Lógica del reloj separada y probada → `npm test` en verde.
- [x] Página con los 4 modos y sus ajustes → se ve en Chrome a tamaño móvil horizontal e iPad horizontal (captura).
- [x] Reloj en marcha: cuenta atrás, fases, rondas, final → captura durante un Tabata y al acabar.
- [x] Revisión independiente (riesgo nivel 1) → informe del revisor sin fallos graves abiertos.
- [x] Sonido, Wake Lock y pantalla completa → comprobación manual del usuario en su móvil/iPad (no se puede observar desde aquí).

## Evidence
- 2026-12-07 · `npm test`: 7 pruebas, 7 pass, 0 fail (AMRAP, EMOM, Tabata, For Time con/sin límite, formato, 3-2-1, modo desconocido).
- 2026-12-07 · Chrome sin ventana (puppeteer), 844×390 (móvil) y 1180×820 (iPad):
  - Tabata a 13,5 s → fase TRABAJO, ronda 1/8. A 33,5 s → DESCANSO 00:06, «Siguiente: ronda 2».
  - Al pasar el final → «¡TERMINADO!» 00:00.
  - For Time: 2 toques en +1 RONDA y TERMINAR a 2:05 → «TIEMPO FINAL» 02:05, «RONDAS 2».
  - Sin desplazamiento horizontal. Errores de JavaScript: ninguno.
- Fallos encontrados por estas pruebas y corregidos: (1) EMPEZAR no arrancaba porque el pitido de desbloqueo lanzaba un error de tiempo negativo; (2) TERMINAR en For Time no mostraba «TIEMPO FINAL».
- `rsc risk`: tier 1, 1 revisor.
- 2026-12-07 · Revisión independiente: la lógica del reloj es correcta (pausa sin desfase, sin pitidos en pausa, Tabata sin descanso final). 6 riesgos, todos corregidos:
  1. iOS corta el audio tras bloquear/cambiar de app → se reactiva en cada toque y al volver a la página.
  2. Interruptor de silencio de iOS → `navigator.audioSession.type = 'playback'` donde existe (iOS 17+). En iOS anteriores puede seguir silenciado.
  3. Carrera del Wake Lock al salir pronto → bandera «wanted», se suelta si llega tarde.
  4. Reloj con `performance.now()` podría congelarse en iOS → ahora `Date.now()`.
  5. Dos dedos en +/− dejaban el valor subiendo solo → se para antes de cada pulsación.
  6. Ajustes guardados inválidos rompían el plan → se validan contra min/max. Comprobado: `rounds: 0` guardado → arranca con 8 rondas, sin errores.
- Tras las correcciones: `npm test` 7/7, capturas en Chrome iguales, 0 errores de JavaScript.
- 2026-12-07 · Dispositivo real: el log del servidor muestra la carga desde 192.168.1.33 (14:58). El usuario confirma que los pitidos suenan y la pantalla se mantiene encendida. Pantalla completa: no confirmada por separado.

## Next
V1 terminada. Siguiente candidato: publicarla en internet con https (pantalla encendida fiable en iPhone, sin depender del Mac).
