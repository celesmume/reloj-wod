/* Interfaz del reloj: ajustes, pantalla, sonido y pantalla encendida. */
(function () {
  'use strict';

  var Core = window.ClockCore;
  var PRESTART_MS = 10000;
  var STORAGE_KEY = 'reloj-wod-v1';

  // ---------- Definición de modos ----------
  // type 'time' se muestra como mm:ss; 'count' como número.
  var MODES = {
    amrap: {
      label: 'AMRAP',
      fields: [
        { key: 'duration', label: 'Duración', type: 'time', min: 60, max: 3600, step: 60,
          presets: [[300, '5′'], [600, '10′'], [720, '12′'], [900, '15′'], [1200, '20′']] }
      ],
      defaults: { duration: 720 },
      summary: function (c) { return 'Máximo de rondas en <b>' + mins(c.duration) + '</b>.'; }
    },
    emom: {
      label: 'EMOM',
      fields: [
        { key: 'interval', label: 'Cada', type: 'time', min: 15, max: 600, step: 15,
          presets: [[60, '1′'], [90, '1′30'], [120, '2′'], [180, '3′']] },
        { key: 'rounds', label: 'Rondas', type: 'count', min: 1, max: 99, step: 1,
          presets: [[8, '8'], [10, '10'], [12, '12'], [20, '20']] }
      ],
      defaults: { interval: 60, rounds: 10 },
      summary: function (c) {
        return '<b>' + c.rounds + '</b> rondas, una cada <b>' + Core.formatTime(c.interval * 1000) +
          '</b>. Total <b>' + mins(c.interval * c.rounds) + '</b>.';
      }
    },
    fortime: {
      label: 'FOR TIME',
      fields: [
        { key: 'cap', label: 'Time cap', type: 'time', min: 0, max: 5400, step: 60, zeroLabel: 'SIN LÍMITE',
          presets: [[0, 'Sin'], [600, '10′'], [900, '15′'], [1200, '20′'], [1800, '30′']] }
      ],
      defaults: { cap: 1200 },
      summary: function (c) {
        return c.cap > 0
          ? 'Lo antes posible. Límite de <b>' + mins(c.cap) + '</b>.'
          : 'Lo antes posible, <b>sin límite</b> de tiempo.';
      }
    },
    tabata: {
      label: 'TABATA',
      fields: [
        { key: 'work', label: 'Trabajo', type: 'time', min: 5, max: 600, step: 5,
          presets: [[20, '20″'], [30, '30″'], [40, '40″'], [45, '45″']] },
        { key: 'rest', label: 'Descanso', type: 'time', min: 0, max: 600, step: 5,
          presets: [[10, '10″'], [15, '15″'], [20, '20″']] },
        { key: 'rounds', label: 'Rondas', type: 'count', min: 1, max: 99, step: 1,
          presets: [[8, '8'], [10, '10'], [12, '12']] }
      ],
      defaults: { work: 20, rest: 10, rounds: 8 },
      summary: function (c) {
        var total = c.work * c.rounds + c.rest * (c.rounds - 1);
        return '<b>' + c.rounds + '</b> × (' + c.work + '″ trabajo / ' + c.rest +
          '″ descanso). Total <b>' + Core.formatTime(total * 1000) + '</b>.';
      }
    }
  };

  function mins(s) {
    return s % 60 === 0 ? (s / 60) + ' min' : Core.formatTime(s * 1000);
  }

  // ---------- Ajustes guardados ----------
  var saved = load();
  var current = saved.mode && MODES[saved.mode] ? saved.mode : 'amrap';
  var configs = {};
  Object.keys(MODES).forEach(function (m) {
    var stored = (saved.configs || {})[m] || {};
    configs[m] = {};
    // Solo se aceptan valores guardados válidos; el resto vuelve al valor por defecto.
    MODES[m].fields.forEach(function (f) {
      var v = Number(stored[f.key]);
      configs[m][f.key] = (isFinite(v) && v >= f.min && v <= f.max) ? v : MODES[m].defaults[f.key];
    });
  });

  function load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ mode: current, configs: configs })); }
    catch (e) { /* sin almacenamiento: se usan los valores por defecto */ }
  }

  // ---------- Pantalla de ajustes ----------
  var $ = function (id) { return document.getElementById(id); };
  var fieldsEl = $('fields');
  var summaryEl = $('summary');

  document.querySelectorAll('.mode').forEach(function (btn) {
    btn.addEventListener('click', function () { selectMode(btn.dataset.mode); });
  });

  function selectMode(mode) {
    current = mode;
    document.querySelectorAll('.mode').forEach(function (b) {
      b.setAttribute('aria-selected', String(b.dataset.mode === mode));
    });
    renderFields();
    save();
  }

  function fmtField(f, v) {
    if (f.type === 'count') return String(v);
    if (v === 0 && f.zeroLabel) return f.zeroLabel;
    return Core.formatTime(v * 1000);
  }

  function renderFields() {
    var def = MODES[current];
    var cfg = configs[current];
    fieldsEl.innerHTML = '';
    def.fields.forEach(function (f) {
      var wrap = document.createElement('div');
      wrap.className = 'field';
      wrap.innerHTML =
        '<div class="field__label">' + f.label + '</div>' +
        '<div class="stepper">' +
          '<button class="stepper__btn" data-dir="-1" aria-label="Menos ' + f.label + '">−</button>' +
          '<div class="stepper__value"></div>' +
          '<button class="stepper__btn" data-dir="1" aria-label="Más ' + f.label + '">+</button>' +
        '</div>' +
        '<div class="presets"></div>';

      var valueEl = wrap.querySelector('.stepper__value');
      var presetsEl = wrap.querySelector('.presets');

      function update() {
        valueEl.textContent = fmtField(f, cfg[f.key]);
        valueEl.style.fontSize = (f.zeroLabel && cfg[f.key] === 0) ? '0.6em' : '';
        presetsEl.querySelectorAll('.chip').forEach(function (c) {
          c.classList.toggle('is-on', Number(c.dataset.v) === cfg[f.key]);
        });
        summaryEl.innerHTML = def.summary(cfg);
        save();
      }

      (f.presets || []).forEach(function (p) {
        var chip = document.createElement('button');
        chip.className = 'chip';
        chip.dataset.v = p[0];
        chip.textContent = p[1];
        chip.addEventListener('click', function () { cfg[f.key] = p[0]; update(); });
        presetsEl.appendChild(chip);
      });

      wrap.querySelectorAll('.stepper__btn').forEach(function (b) {
        holdRepeat(b, function () {
          var dir = Number(b.dataset.dir);
          var v = cfg[f.key] + dir * f.step;
          cfg[f.key] = Math.min(f.max, Math.max(f.min, v));
          update();
        });
      });

      fieldsEl.appendChild(wrap);
      update();
    });
  }

  // Mantener pulsado repite el paso (rápido para subir de 1 en 1 a 40 rondas).
  function holdRepeat(btn, fn) {
    var t1, t2;
    function stop() { clearTimeout(t1); clearInterval(t2); }
    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      stop(); // un segundo dedo no deja un temporizador huérfano
      fn();
      t1 = setTimeout(function () { t2 = setInterval(fn, 90); }, 400);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { btn.addEventListener(ev, stop); });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); }
    });
  }

  // ---------- Sonido (Web Audio, sin archivos) ----------
  var audio = null;
  function unlockAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    // iOS 17+: tratar los pitidos como reproducción, no como timbre,
    // para que suenen aunque el interruptor de silencio esté activado.
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* no soportado */ }
    if (!audio) audio = new AC();
    resumeAudio();
    // Un sonido mudo desbloquea el audio en iOS.
    beep(0, 0.01, 0);
  }
  // iOS deja el audio «suspendido» o «interrumpido» tras bloquear la pantalla,
  // cambiar de app o una llamada. Se reactiva en cada toque y al volver a la página.
  function resumeAudio() {
    if (audio && audio.state !== 'running' && audio.resume) {
      audio.resume().catch(function () { /* se reintentará en el próximo toque */ });
    }
  }
  function beep(freq, seconds, volume) {
    if (!audio) return;
    resumeAudio();
    var t = audio.currentTime;
    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = 'square';
    osc.frequency.value = freq || 440;
    var v = volume === undefined ? 0.35 : volume;
    var fade = Math.min(0.03, seconds / 2);
    gain.gain.setValueAtTime(v, t);
    gain.gain.setValueAtTime(v, t + seconds - fade);
    gain.gain.linearRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }
  var SOUND = {
    tick:  function () { beep(880, 0.15); },
    go:    function () { beep(1320, 0.6); },
    rest:  function () { beep(520, 0.6); },
    end:   function () {
      beep(1320, 0.3);
      setTimeout(function () { beep(1320, 0.3); }, 380);
      setTimeout(function () { beep(1760, 0.9); }, 760);
    }
  };

  // ---------- Pantalla encendida ----------
  var wakeLock = null;
  var wakeWanted = false;
  var wakePending = false;
  function keepAwake() {
    wakeWanted = true;
    if (!('wakeLock' in navigator) || wakeLock || wakePending) return;
    wakePending = true;
    navigator.wakeLock.request('screen').then(function (lock) {
      wakePending = false;
      // Si mientras tanto se salió del reloj, se suelta enseguida.
      if (!wakeWanted) { lock.release(); return; }
      wakeLock = lock;
      lock.addEventListener('release', function () { wakeLock = null; });
    }).catch(function () { wakePending = false; /* no disponible: se ignora */ });
  }
  function letSleep() {
    wakeWanted = false;
    if (wakeLock) { wakeLock.release(); wakeLock = null; }
  }

  // ---------- Pantalla completa ----------
  var fsBtn = $('fullscreen');
  var root = document.documentElement;
  var canFs = !!(root.requestFullscreen || root.webkitRequestFullscreen);
  fsBtn.hidden = !canFs;
  fsBtn.addEventListener('click', function () {
    var isFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (isFs) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
  });

  // ---------- El reloj ----------
  var clockEl = $('clock');
  var digitsEl = $('digits');
  var phaseEl = $('phaseLabel');
  var roundEl = $('roundLabel');
  var subEl = $('subLabel');
  var barEl = $('barFill');
  var pauseBtn = $('pause');
  var roundPlusBtn = $('roundPlus');
  var finishBtn = $('finish');

  var run = null; // { plan, mode, startedAt, pausedAt, finishedAt, rounds, lastIndex, lastSec }
  var timer = null;

  // Hora real del sistema: sigue avanzando aunque iOS congele la página con la pantalla bloqueada.
  function now() { return Date.now(); }

  function elapsed() {
    var ref = run.finishedAt || run.pausedAt || now();
    return ref - run.startedAt - PRESTART_MS;
  }

  function start() {
    // El sonido nunca debe impedir que el reloj arranque.
    try { unlockAudio(); } catch (e) { /* sin sonido */ }
    run = {
      mode: current,
      plan: Core.buildPlan(current, configs[current]),
      startedAt: now(),
      pausedAt: null,
      finishedAt: null,
      rounds: 0,
      lastIndex: -1,
      lastSec: null,
      prestartSec: null
    };
    $('modeLabel').textContent = MODES[current].label;
    roundPlusBtn.hidden = current !== 'amrap' && current !== 'fortime';
    finishBtn.hidden = current !== 'fortime';
    pauseBtn.hidden = false;
    pauseBtn.textContent = 'PAUSA';
    show('clock');
    keepAwake();
    clearInterval(timer);
    timer = setInterval(tick, 100);
    tick();
  }

  function tick() {
    if (!run) return;
    var e = elapsed();

    // Cuenta atrás previa
    if (e < 0) {
      var pre = Math.ceil(-e / 1000);
      if (!run.pausedAt && pre !== run.prestartSec) {
        if (pre <= 3) SOUND.tick();
        run.prestartSec = pre;
      }
      setPhase(run.pausedAt ? 'paused' : 'prestart', run.pausedAt ? 'PAUSA' : 'PREPARADOS');
      setDigits(String(pre));
      roundEl.textContent = '';
      subEl.innerHTML = '';
      barEl.style.width = ((1 - (-e / PRESTART_MS)) * 100) + '%';
      return;
    }

    var s = Core.stateAt(run.plan, e);

    // Fin por el reloj, o fin manual con TERMINAR (For Time).
    if (s.done && !run.finishedAt) {
      return finish(run.startedAt + PRESTART_MS + run.plan.total, true);
    }
    if (run.finishedAt) return renderDone(s);

    // Pitidos: cambio de tramo y 3-2-1
    if (!run.pausedAt) {
      if (s.index !== run.lastIndex) {
        (s.kind === 'rest' ? SOUND.rest : SOUND.go)();
        run.lastIndex = s.index;
        run.lastSec = null;
      }
      var left = Core.secondsLeft(s);
      if (left !== run.lastSec) {
        if (left <= 3 && left >= 1) SOUND.tick();
        run.lastSec = left;
      }
    }

    var label = s.kind === 'rest' ? 'DESCANSO' : (run.mode === 'fortime' ? 'A TOPE' : 'TRABAJO');
    setPhase(run.pausedAt ? 'paused' : s.kind, run.pausedAt ? 'PAUSA' : label);
    setDigits(Core.formatTime(s.display, run.plan.countUp));
    roundEl.textContent = roundText(s);
    subEl.innerHTML = subText(s, e);
    barEl.style.width = (run.plan.countUp ? s.totalProgress : s.progress) * 100 + '%';
  }

  function roundText(s) {
    if (run.mode === 'emom' || run.mode === 'tabata') return 'RONDA ' + s.round + '/' + s.totalRounds;
    if (run.mode === 'amrap' || run.mode === 'fortime') return run.rounds ? 'RONDAS ' + run.rounds : '';
    return '';
  }

  function subText(s, e) {
    if (run.mode === 'fortime') {
      return run.plan.total === Infinity ? 'Sin límite' :
        'Cap ' + Core.formatTime(run.plan.total, true) + ' · quedan <b>' + Core.formatTime(run.plan.total - e) + '</b>';
    }
    if (run.mode === 'tabata' && s.kind === 'rest') return 'Siguiente: ronda ' + (s.round + 1);
    return 'Total ' + Core.formatTime(run.plan.total - e) + ' restante';
  }

  function renderDone(s) {
    setPhase('done', run.mode === 'fortime' && run.finishedEarly ? 'TIEMPO FINAL' : '¡TERMINADO!');
    var shown = run.mode === 'fortime'
      ? Core.formatTime(run.finishedAt - run.startedAt - PRESTART_MS, true)
      : Core.formatTime(s.display, run.plan.countUp);
    setDigits(shown);
    roundEl.textContent = roundText(s);
    if (run.mode === 'amrap') subEl.innerHTML = 'Rondas: <b>' + run.rounds + '</b>';
    else if (run.mode === 'fortime' && !run.finishedEarly) subEl.innerHTML = 'Time cap alcanzado';
    else subEl.innerHTML = '';
    barEl.style.width = '100%';
  }

  function finish(at, byClock) {
    run.finishedAt = at;
    run.finishedEarly = !byClock;
    run.pausedAt = null;
    clearInterval(timer);
    timer = null;
    SOUND.end();
    letSleep();
    pauseBtn.hidden = true;
    roundPlusBtn.hidden = true;
    finishBtn.hidden = true;
    clockEl.classList.remove('is-running');
    tick();
  }

  function setPhase(phase, text) {
    clockEl.dataset.phase = phase;
    clockEl.classList.toggle('is-running', phase === 'work' || phase === 'rest');
    phaseEl.textContent = text;
  }

  function setDigits(text) {
    if (digitsEl.textContent !== text) digitsEl.textContent = text;
    digitsEl.classList.toggle('is-long', text.length > 5);
    digitsEl.classList.toggle('is-short', text.length <= 2);
  }

  function togglePause() {
    if (!run || run.finishedAt) return;
    if (run.pausedAt) {
      run.startedAt += now() - run.pausedAt;
      run.pausedAt = null;
      pauseBtn.textContent = 'PAUSA';
      keepAwake();
    } else {
      run.pausedAt = now();
      pauseBtn.textContent = 'SEGUIR';
    }
    tick();
  }

  function reset() {
    if (!run) return;
    if (!run.finishedAt && !confirm('¿Reiniciar el reloj desde el principio?')) return;
    start();
  }

  function exit() {
    if (run && !run.finishedAt && elapsed() > 0 && !confirm('¿Salir? Se perderá el entreno en curso.')) return;
    clearInterval(timer);
    timer = null;
    run = null;
    letSleep();
    show('setup');
  }

  function show(id) {
    document.querySelectorAll('.screen').forEach(function (s) {
      s.classList.toggle('is-active', s.id === id);
    });
  }

  $('start').addEventListener('click', start);
  pauseBtn.addEventListener('click', togglePause);
  $('reset').addEventListener('click', reset);
  $('exit').addEventListener('click', exit);
  roundPlusBtn.addEventListener('click', function () {
    if (!run || run.finishedAt || elapsed() < 0) return;
    run.rounds++;
    beep(990, 0.08);
    tick();
  });
  finishBtn.addEventListener('click', function () {
    if (!run || run.finishedAt || elapsed() < 0) return;
    finish(run.pausedAt || now(), false);
  });

  // Teclado (útil con un portátil conectado a la tele): espacio = pausa, R = ronda.
  document.addEventListener('keydown', function (e) {
    if (!run) return;
    if (e.code === 'Space') { e.preventDefault(); togglePause(); }
    else if ((e.key === 'r' || e.key === 'R') && !roundPlusBtn.hidden) roundPlusBtn.click();
    else if (e.key === 'Escape') exit();
  });

  // Al volver a la pestaña, recuperar la pantalla encendida.
  // Cualquier toque en la pantalla del reloj reactiva el sonido si iOS lo cortó.
  clockEl.addEventListener('pointerdown', resumeAudio);

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') resumeAudio();
    if (document.visibilityState === 'visible' && run && !run.finishedAt && !run.pausedAt) {
      keepAwake();
      tick();
    }
  });

  // Arranque
  selectMode(current);

  // Gancho para pruebas automáticas: adelanta el reloj sin esperar.
  window.__reloj = {
    skip: function (ms) { if (run) { run.startedAt -= ms; tick(); } }
  };
})();
