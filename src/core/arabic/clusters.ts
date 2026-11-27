import { combiningClass, isMark } from './marks';

/**
 * Grapheme-cluster helpers for Arabic text. One cluster is a base letter plus
 * every combining mark attached to it, which is the unit a reader perceives as
 * a single letter — and the unit Backspace should not split.
 */

/** Index of the base letter that the character before `pos` belongs to. */
export function clusterStart(text: string, pos: number): number {
  let index = pos;
  while (index > 0 && isMark(text[index - 1])) index -= 1;
  // Include the base letter itself, then re-attach any marks that follow it.
  if (index > 0) index -= 1;
  // If we landed on a mark (text starting with marks), walk back over it too.
  while (index > 0 && isMark(text[index])) index -= 1;
  return index;
}

/**
 * Index just past the last mark attached to the cluster that starts at `pos`.
 * Accepts either the base-letter index or the position right after it.
 */
export function clusterEnd(text: string, pos: number): number {
  let index = pos;
  if (index < text.length && !isMark(text[index])) index += 1;
  while (index < text.length && isMark(text[index])) index += 1;
  return index;
}

/**
 * Where a new mark should go inside the cluster ending at `pos`.
 *
 * Marks are kept in canonical combining-class order so that the stored string
 * compares equal to its NFC form, which keeps search and equality predictable.
 */
export function insertPositionForMark(text: string, pos: number, mark: string): number {
  const start = clusterStart(text, pos);
  if (start >= pos) return pos; // nothing to attach to; insert as typed
  const incoming = combiningClass(mark);
  for (let index = start + 1; index < pos; index += 1) {
    if (combiningClass(text[index]) > incoming) return index;
  }
  return pos;
}

/** Expand a range so it never splits a cluster at either end. */
export function expandToClusters(text: string, from: number, to: number): { from: number; to: number } {
  let start = from;
  while (start > 0 && isMark(text[start])) start -= 1;
  let end = to;
  while (end < text.length && isMark(text[end])) end += 1;
  return { from: start, to: end };
}