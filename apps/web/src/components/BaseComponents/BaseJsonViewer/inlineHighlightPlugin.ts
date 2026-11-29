import { RangeSetBuilder } from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  type ViewUpdate,
} from "@codemirror/view";

const PLACEHOLDER_RE = /\{\{[a-zA-Z0-9_]+\}\}/g;
const TAG_RE = /<\/?[a-zA-Z][\w-]*>/g;

const placeholderMark = Decoration.mark({ class: "cm-json-placeholder" });
const tagMark = Decoration.mark({ class: "cm-json-tag" });

function computeDecorations(view: EditorView): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();

  for (const { from, to } of view.visibleRanges) {
    const text = view.state.doc.sliceString(from, to);
    const matches: { start: number; end: number; mark: Decoration }[] = [];

    for (const match of text.matchAll(PLACEHOLDER_RE)) {
      const start = from + (match.index ?? 0);
      matches.push({
        start,
        end: start + match[0].length,
        mark: placeholderMark,
      });
    }

    for (const match of text.matchAll(TAG_RE)) {
      const start = from + (match.index ?? 0);
      matches.push({ start, end: start + match[0].length, mark: tagMark });
    }

    matches.sort((a, b) => a.start - b.start);
    for (const { start, end, mark } of matches) {
      builder.add(start, end, mark);
    }
  }

  return builder.finish();
}

export const inlineHighlightPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = computeDecorations(view);
    }

    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = computeDecorations(update.view);
      }
    }
  },
  { decorations: (plugin) => plugin.decorations },
);
