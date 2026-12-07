'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildPlan, stateAt, formatTime, secondsLeft } = require('../web/core.js');

test('AMRAP: un tramo que cuenta hacia atrás', () => {
  const p = buildPlan('amrap', { duration: 600 });
  assert.equal(p.segments.length, 1);
  assert.equal(p.total, 600000);
  const s = stateAt(p, 1000);
  assert.equal(s.done, false);
  assert.equal(formatTime(s.display, p.countUp), '09:59');
  assert.equal(stateAt(p, 600000).done, true);
});

test('EMOM: rondas del mismo intervalo', () => {
  const p = buildPlan('emom', { interval: 60, rounds: 10 });
  assert.equal(p.segments.length, 10);
  const s = stateAt(p, 61500);
  assert.equal(s.round, 2);
  assert.equal(formatTime(s.display, false), '00:59');
  assert.equal(stateAt(p, 599999).round, 10);
  assert.equal(stateAt(p, 600000).done, true);
});

test('Tabata: alterna trabajo y descanso, sin descanso final', () => {
  const p = buildPlan('tabata', { work: 20, rest: 10, rounds: 8 });
  assert.equal(p.segments.length, 15);
  assert.equal(p.total, (8 * 20 + 7 * 10) * 1000);
  assert.equal(stateAt(p, 19999).kind, 'work');
  const rest = stateAt(p, 20000);
  assert.equal(rest.kind, 'rest');
  assert.equal(rest.round, 1);
  const r2 = stateAt(p, 30000);
  assert.equal(r2.kind, 'work');
  assert.equal(r2.round, 2);
  assert.equal(stateAt(p, p.total - 1).round, 8);
  assert.equal(stateAt(p, p.total).done, true);
});

test('For Time: cuenta hacia arriba, con y sin límite', () => {
  const capped = buildPlan('fortime', { cap: 720 });
  assert.equal(capped.countUp, true);
  assert.equal(formatTime(stateAt(capped, 65400).display, true), '01:05');
  assert.equal(stateAt(capped, 720000).done, true);
  assert.equal(formatTime(stateAt(capped, 720000).display, true), '12:00');

  const open = buildPlan('fortime', { cap: 0 });
  assert.equal(open.total, Infinity);
  const s = stateAt(open, 3 * 3600 * 1000);
  assert.equal(s.done, false);
  assert.equal(s.totalProgress, 0);
  assert.equal(secondsLeft(s), Infinity);
});

test('formatTime: cuenta atrás redondea hacia arriba y soporta horas', () => {
  assert.equal(formatTime(1, false), '00:01');
  assert.equal(formatTime(0, false), '00:00');
  assert.equal(formatTime(999, true), '00:00');
  assert.equal(formatTime(3725000, true), '1:02:05');
});

test('secondsLeft: entero de segundos restantes del tramo', () => {
  const p = buildPlan('amrap', { duration: 10 });
  assert.equal(secondsLeft(stateAt(p, 7001)), 3);
  assert.equal(secondsLeft(stateAt(p, 9999)), 1);
});

test('modo desconocido falla', () => {
  assert.throws(() => buildPlan('xyz', {}), /desconocido/);
});
