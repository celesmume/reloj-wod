/*
 * Lógica pura del reloj. Sin DOM, sin sonido: solo tiempo.
 * Funciona en el navegador (window.ClockCore) y en Node (require) para las pruebas.
 */
(function (root) {
  'use strict';

  var SEC = 1000;

  /**
   * Convierte un modo y sus ajustes en una lista de tramos.
   * Cada tramo: { kind: 'work' | 'rest', dur: ms, round: n }.
   */
  function buildPlan(mode, cfg) {
    var segments = [];
    var countUp = false;
    var totalRounds = 1;
    var i;

    switch (mode) {
      case 'amrap':
        segments.push({ kind: 'work', dur: cfg.duration * SEC, round: 1 });
        break;

      case 'emom':
        totalRounds = cfg.rounds;
        for (i = 1; i <= cfg.rounds; i++) {
          segments.push({ kind: 'work', dur: cfg.interval * SEC, round: i });
        }
        break;

      case 'fortime':
        countUp = true;
        segments.push({
          kind: 'work',
          dur: cfg.cap > 0 ? cfg.cap * SEC : Infinity,
          round: 1
        });
        break;

      case 'tabata':
        totalRounds = cfg.rounds;
        for (i = 1; i <= cfg.rounds; i++) {
          segments.push({ kind: 'work', dur: cfg.work * SEC, round: i });
          // Sin descanso tras la última ronda: el entreno acaba con trabajo.
          if (i < cfg.rounds && cfg.rest > 0) {
            segments.push({ kind: 'rest', dur: cfg.rest * SEC, round: i });
          }
        }
        break;

      default:
        throw new Error('Modo desconocido: ' + mode);
    }

    var total = 0;
    for (i = 0; i < segments.length; i++) total += segments[i].dur;

    return {
      mode: mode,
      segments: segments,
      countUp: countUp,
      totalRounds: totalRounds,
      total: total
    };
  }

  /** Estado del reloj a los `elapsed` ms desde el inicio. */
  function stateAt(plan, elapsed) {
    if (elapsed < 0) elapsed = 0;
    var acc = 0;
    for (var i = 0; i < plan.segments.length; i++) {
      var seg = plan.segments[i];
      if (elapsed < acc + seg.dur) {
        var segElapsed = elapsed - acc;
        var segRemaining = seg.dur - segElapsed;
        return {
          done: false,
          index: i,
          kind: seg.kind,
          round: seg.round,
          totalRounds: plan.totalRounds,
          segElapsed: segElapsed,
          segRemaining: segRemaining,
          display: plan.countUp ? elapsed : segRemaining,
          progress: seg.dur === Infinity ? 0 : segElapsed / seg.dur,
          totalProgress: plan.total === Infinity ? 0 : elapsed / plan.total
        };
      }
      acc += seg.dur;
    }
    var last = plan.segments[plan.segments.length - 1];
    return {
      done: true,
      index: plan.segments.length - 1,
      kind: last.kind,
      round: last.round,
      totalRounds: plan.totalRounds,
      segElapsed: last.dur,
      segRemaining: 0,
      display: plan.countUp ? plan.total : 0,
      progress: 1,
      totalProgress: 1
    };
  }

  /**
   * Formato de reloj. Cuenta atrás redondea hacia arriba (00:01 hasta el final),
   * cuenta adelante redondea hacia abajo.
   */
  function formatTime(ms, countUp) {
    var s = countUp ? Math.floor(ms / SEC) : Math.ceil(ms / SEC);
    if (s < 0) s = 0;
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    var mm = (h > 0 && m < 10 ? '0' : '') + (h > 0 ? m : pad(m));
    return (h > 0 ? h + ':' : '') + mm + ':' + pad(sec);
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /** Segundos enteros que quedan en el tramo (para los pitidos 3-2-1). */
  function secondsLeft(state) {
    if (state.segRemaining === Infinity) return Infinity;
    return Math.ceil(state.segRemaining / SEC);
  }

  var api = {
    buildPlan: buildPlan,
    stateAt: stateAt,
    formatTime: formatTime,
    secondsLeft: secondsLeft
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ClockCore = api;
})(typeof window !== 'undefined' ? window : this);
