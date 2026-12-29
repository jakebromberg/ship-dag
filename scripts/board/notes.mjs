// notes.mjs — what the board takes from hand-written text. Prose cannot be refreshed, so the page draws a note only
// while the ticket it names is open, with the day it was written, and reads a run's place in the lane order from the
// issue that holds the order.

import { parseRef, formatRef, refKey } from '../lib/ref.mjs';

/** Whether `s` is a calendar day written YYYY-MM-DD. */
const isDay = (s) => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().startsWith(s);
};

/**
 * board-notes' `callouts` sorted into the ones the page shows, newest first, and the ones it hides for want of a `date`
 * (YYYY-MM-DD) or a `ref` (`owner/repo#N`). One whose ticket is closed is in neither: it has done its work.
 *
 * @param {unknown} callouts
 * @param {(ref:string) => string|undefined} stateOf  `OPEN` or `CLOSED`
 * @returns {{shown:Array<{title:string,text?:string,date:string,ref:string}>, hidden:Array<{title:string,why:string}>}}
 */
export function datedNotes(callouts, stateOf) {
  const shown = [];
  const hidden = [];
  for (const note of Array.isArray(callouts) ? callouts : []) {
    if (!isDay(note?.date)) hidden.push({ title: note?.title, why: 'it has no date (YYYY-MM-DD)' });
    else if (!parseRef(note.ref)) hidden.push({ title: note.title, why: 'it has no ref (owner/repo#N)' });
    else if (stateOf(note.ref) !== 'CLOSED') shown.push(note);
  }
  return { shown: shown.sort((a, b) => b.date.localeCompare(a.date)), hidden };
}

/** The refs of the notes `datedNotes` would read a state for. */
export const noteRefs = (callouts) => (Array.isArray(callouts) ? callouts : []).filter((n) => isDay(n?.date) && parseRef(n.ref)).map((n) => n.ref);

/** Every issue `text` names, as refKeys: `owner/repo#N`, or `#N` for one of `repo`'s. */
const namedIn = (text, repo) => new Set([...text.matchAll(/([\w.-]+\/[\w.-]+)?#(\d+)/g)].map(([, other, n]) => refKey(formatRef(other ?? repo, Number(n)))));

/** An item's bold lead without its asterisks, else its first sentence. */
const leadOf = (item) => /^\*\*(.+?)\*\*/.exec(item)?.[1] ?? /^.*?\.(?=\s|$)/.exec(item)?.[0] ?? item;

/**
 * A run's place in a lane-order issue: the numbered items, each under its `##` heading, that name the run's epic, or, when
 * none does, that name one of its open tickets.
 *
 * @param {string|null} body  the issue's Markdown
 * @param {{repo:string, epic?:string, open:Iterable<string>}} run  `repo`: the lane-order issue's, which a bare `#N` names
 * @returns {Array<{heading:string, number:number, title:string}>}  `heading` ends at its first comma
 */
export function laneLines(body, { repo, epic, open }) {
  const items = [];
  let heading = '';
  for (const line of String(body ?? '').split(/\r?\n/)) {
    const h = /^##\s+(.+)$/.exec(line);
    if (h) heading = h[1].split(',')[0].trim();
    const m = /^(\d+)\.\s+(.+)$/.exec(line);
    if (m && heading) items.push({ heading, number: Number(m[1]), title: leadOf(m[2]).trim(), named: namedIn(m[2], repo) });
  }
  const naming = (refs) => items.filter(({ named }) => refs.some((r) => named.has(refKey(r))));
  const own = epic ? naming([epic]) : [];
  return (own.length ? own : naming([...open])).map(({ named, ...line }) => line);
}
