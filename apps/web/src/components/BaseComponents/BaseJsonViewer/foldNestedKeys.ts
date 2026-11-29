import { foldable, foldEffect } from "@codemirror/language";
import type { EditorView } from "@codemirror/view";
import type { StateEffect } from "@codemirror/state";

export function foldNestedKeys(view: EditorView): boolean {
  const { state } = view;
  const effects: StateEffect<unknown>[] = [];

  const firstLine = view.lineBlockAt(0);
  let pos = firstLine.to + 1;

  while (pos < state.doc.length) {
    const line = view.lineBlockAt(pos);
    const range = foldable(state, line.from, line.to);
    if (range && range.from > 0) {
      effects.push(foldEffect.of(range));
    }
    pos = (range ? view.lineBlockAt(range.to) : line).to + 1;
  }

  if (effects.length) view.dispatch({ effects });
  return effects.length > 0;
}
