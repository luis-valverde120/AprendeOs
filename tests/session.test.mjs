import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceRobot, formatDuration, isRestricted, LEGACY_KEY, loadSession, normalizeSession, STORAGE_KEY } from '../lib/session.mjs';

test('migra las notas y el progreso V1 al modelo V2', () => {
  const storage = { getItem: key => key === LEGACY_KEY ? JSON.stringify({ pin: '1234', limit: 20, used: 55, note: 'Mi nota', done: ['lab', 'lab'], reading: 1 }) : null };
  const value = loadSession(storage);
  assert.equal(value.note, 'Mi nota');
  assert.deepEqual(value.done, ['lab']);
  assert.equal(value.used, 55);
  assert.equal(value.pin, '1234');
});

test('usa V1 si el registro V2 está dañado y tolera almacenamiento bloqueado', () => {
  assert.equal(loadSession({ getItem: key => key === STORAGE_KEY ? '{bad' : '{"note":"V1"}' }).note, 'V1');
  assert.equal(loadSession({ getItem() { throw Error('Blocked'); } }).limit, 30);
});

test('normaliza datos antiguos o inválidos', () => {
  const value = normalizeSession({ used: -20, done: [5, null, 'book'], brightness: 0, limit: 999, pin: 'abc' });
  assert.equal(value.used, 0);
  assert.equal(value.limit, 30);
  assert.equal(value.brightness, 45);
  assert.equal(value.pin, '');
  assert.deepEqual(value.done, ['book']);
  assert.equal(normalizeSession(null).limit, 30);
});

test('al alcanzar el límite permite el acceso al adulto pero restringe el aprendizaje', () => {
  const session = normalizeSession({ limit: 5, used: 300 });
  for (const route of ['home', 'quiz', 'library', 'article:nuclear', 'programming', 'recent']) assert.equal(isRestricted(route, session), true);
  for (const route of ['settings', 'family', 'lock', 'shade', 'limit']) assert.equal(isRestricted(route, session), false);
});

test('el robot respeta bordes y alcanza la meta con una secuencia válida', () => {
  assert.equal(advanceRobot(3, 'right'), null);
  assert.equal(advanceRobot(8, 'down'), null);
  assert.equal(advanceRobot(0, 'unknown'), null);
  let position = 0;
  for (const command of ['right', 'right', 'right', 'down', 'down']) position = advanceRobot(position, command);
  assert.equal(position, 11);
});

test('el tiempo nunca se muestra como negativo', () => {
  assert.equal(formatDuration(-1), '0:00');
  assert.equal(formatDuration(89.9), '1:29');
});
