// Tests for what the board takes from hand-written text: dated notes, and the lines of a lane-order issue.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { datedNotes, laneLines } from './notes.mjs';

const note = (over = {}) => ({ title: 'Try it', text: 'Flip the switch.', date: '2026-10-08', ref: 'o/r#1', ...over });
const states = (map) => (ref) => map[ref];

test('a note with a date and an open ticket is shown with both', () => {
  assert.deepEqual(datedNotes([note()], states({ 'o/r#1': 'OPEN' })), { shown: [note()], hidden: [] });
});

test('a note drops off, without a warning, when its ticket closes', () => {
  assert.deepEqual(datedNotes([note()], states({ 'o/r#1': 'CLOSED' })), { shown: [], hidden: [] });
});

for (const [name, over, why] of [
  ['no date', { date: undefined }, /date/],
  ['a date that is not YYYY-MM-DD', { date: 'Oct 8' }, /date/],
  ['a day the calendar lacks', { date: '2026-02-30' }, /date/],
  ['no ticket', { ref: undefined }, /ref/],
  ['a bare ticket number', { ref: '#1' }, /ref/],
]) {
  test(`a note with ${name} is hidden, and the reason says what is missing`, () => {
    const { shown, hidden } = datedNotes([note(over)], states({ 'o/r#1': 'OPEN' }));
    assert.deepEqual(shown, []);
    assert.equal(hidden.length, 1);
    assert.equal(hidden[0].title, 'Try it');
    assert.match(hidden[0].why, why);
  });
}

test('newer notes come first, and callouts that are no array are none', () => {
  const [a, b] = [note({ title: 'Old', date: '2026-10-01' }), note({ title: 'New' })];
  assert.deepEqual(datedNotes([a, b], states({ 'o/r#1': 'OPEN' })).shown.map((n) => n.title), ['New', 'Old']);
  for (const v of [undefined, null, 'x', { title: 'x' }]) assert.deepEqual(datedNotes(v, states({})), { shown: [], hidden: [] });
});

const ORDER = `Intro 1. not a list.

## Running now

1. **Effects (#10), through its flip.** In order: #11, then #12.
2. **The stack (#20) with parts (x/y#7), as one lane.** #21 first.

## Next, in this order, when a slot frees

3. **Close-out.** Two issues: #11 and #31.
4. Walking fixes (#40). No bold here.
`;
const lines = (epic, open = []) => laneLines(ORDER, { repo: 'o/r', epic, open: new Set(open) });

test('the item that names the epic is the lane, under its heading up to the first comma', () => {
  assert.deepEqual(lines('o/r#10'), [{ heading: 'Running now', number: 1, title: 'Effects (#10), through its flip.' }]);
  assert.deepEqual(lines('o/r#40'), [{ heading: 'Next', number: 4, title: 'Walking fixes (#40).' }]);
});

test('an item that names the epic wins over items that name only its tickets', () => {
  assert.deepEqual(lines('o/r#10', ['o/r#11', 'o/r#31']).map((l) => l.number), [1]);
});

test('with no item naming the epic, every item naming an open ticket of the run counts', () => {
  assert.deepEqual(lines('o/r#99', ['o/r#11']).map((l) => l.number), [1, 3]);
  assert.deepEqual(lines('o/r#99', ['x/y#7']).map((l) => l.number), [2], 'a full ref names its own repo');
  assert.deepEqual(lines(undefined, ['o/r#31']).map((l) => l.number), [3], 'a label run has no epic');
});

test('a number is matched whole, and a run no item names has no lines', () => {
  assert.deepEqual(lines('o/r#1'), []);
  assert.deepEqual(lines('o/r#7'), [], 'x/y#7 is not o/r#7');
  assert.deepEqual(laneLines('', { repo: 'o/r', epic: 'o/r#1', open: new Set() }), []);
  assert.deepEqual(laneLines(null, { repo: 'o/r', epic: 'o/r#1', open: new Set() }), []);
});
