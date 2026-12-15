// The event bus (src/core/events.js): emit walks a list made once per change
// of listeners, not a fresh copy per event, and still behaves exactly as a
// copy did when a listener subscribes or unsubscribes part-way through.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';

test('emit calls every listener in order, with the payload and the extra', () => {
  const bus = new EventBus(), heard = [];
  bus.on('x', (p, e) => heard.push(['a', p, e]));
  bus.on('x', (p) => heard.push(['b', p]));
  bus.emit('x', 1, 'here');
  bus.emit('y', 2);
  assert.deepEqual(heard, [['a', 1, 'here'], ['b', 1]]);
});

test('no copy per emit: the same list is walked until the listeners change', () => {
  const bus = new EventBus();
  const off = bus.on('x', () => {});
  const set = bus.listeners.get('x');
  bus.emit('x');
  const list = set.snapshot();
  bus.emit('x'); bus.emit('x');
  assert.equal(set.snapshot(), list);
  bus.on('x', () => {});
  assert.notEqual(set.snapshot(), list, 'made again after a change');
  assert.equal(set.snapshot().length, 2);
  off();
  assert.equal(set.snapshot().length, 1);
});

test('a listener unsubscribed during an emit still hears that one, then no more', () => {
  const bus = new EventBus(), heard = [];
  let offB = null;
  bus.on('x', () => { heard.push('a'); offB?.(); });
  offB = bus.on('x', () => heard.push('b'));
  bus.emit('x');
  bus.emit('x');
  assert.deepEqual(heard, ['a', 'b', 'a']);
});

test('a listener added during an emit is first called by the next one', () => {
  const bus = new EventBus(), heard = [];
  let added = false;
  bus.on('x', () => {
    heard.push('a');
    if (!added) { added = true; bus.on('x', () => heard.push('late')); }
  });
  bus.emit('x');
  assert.deepEqual(heard, ['a']);
  bus.emit('x');
  assert.deepEqual(heard, ['a', 'a', 'late']);
});

test('a listener that unsubscribes itself, and one that throws, leave the rest alone', (t) => {
  const bus = new EventBus(), heard = [];
  t.mock.method(console, 'error', () => {});
  const once = bus.on('x', () => { heard.push('once'); once(); });
  bus.on('x', () => { throw new Error('boom'); });
  bus.on('x', () => heard.push('c'));
  bus.emit('x'); bus.emit('x');
  assert.deepEqual(heard, ['once', 'c', 'c']);
  assert.equal(console.error.mock.callCount(), 2);
});

test('editing the listener sets directly (as returnWorld.js does) is seen by the next emit', () => {
  const bus = new EventBus(), heard = [];
  const a = () => heard.push('a');
  bus.on('x', a);
  bus.on('x', () => heard.push('b'));
  bus.emit('x');
  bus.listeners.get('x').delete(a);
  bus.emit('x');
  assert.deepEqual(heard, ['a', 'b', 'b']);
  // A plain Set put in from outside still works.
  bus.listeners.set('y', new Set([() => heard.push('y')]));
  bus.emit('y');
  assert.equal(heard.at(-1), 'y');
});
