import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { json } from "@codemirror/lang-json";
import {
  codeFolding,
  foldGutter,
  foldKeymap,
  HighlightStyle,
  syntaxHighlighting,
} from "@codemirror/language";
import { search, searchKeymap } from "@codemirror/search";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { inlineHighlightPlugin } from "./inlineHighlightPlugin";

const jsonHighlightStyle = HighlightStyle.define([
  { tag: tags.propertyName, color: "var(--color-json-key)" },
  { tag: tags.string, color: "var(--color-json-string)" },
  {
    tag: [tags.punctuation, tags.separator, tags.brace, tags.squareBracket],
    color: "var(--color-muted-foreground-subtle)",
  },
]);

const editorTheme = EditorView.theme({
  "&": {
    height: "100%",
    backgroundColor: "var(--color-card)",
    color: "var(--color-foreground)",
  },
  ".cm-scroller": {
    overflow: "auto",
    fontFamily:
      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    fontSize: "0.8125rem",
  },
  ".cm-gutters": {
    backgroundColor: "var(--color-card)",
    color: "var(--color-muted-foreground-subtle)",
    border: "none",
  },
  ".cm-activeLineGutter, .cm-activeLine": {
    backgroundColor: "transparent",
  },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
    backgroundColor: "var(--color-accent) !important",
  },
  ".cm-json-placeholder, .cm-json-placeholder *": {
    color: "var(--color-json-placeholder) !important",
  },
  ".cm-json-tag, .cm-json-tag *": {
    color: "var(--color-tag-chip-foreground) !important",
  },
  ".cm-panels": {
    backgroundColor: "var(--color-card-header)",
    color: "var(--color-card-header-foreground)",
  },
  ".cm-panels.cm-panels-top": {
    borderBottom: "1px solid var(--color-border)",
  },
  ".cm-textfield": {
    backgroundColor: "var(--color-input)",
    color: "var(--color-foreground)",
    border: "1px solid var(--color-border)",
  },
  ".cm-button": {
    backgroundColor: "var(--color-secondary)",
    color: "var(--color-secondary-foreground)",
    border: "1px solid var(--color-border)",
    backgroundImage: "none",
  },
});

export function createEditorExtensions() {
  return [
    lineNumbers(),
    codeFolding(),
    foldGutter(),
    history(),
    search({ top: true }),
    keymap.of([
      ...defaultKeymap,
      ...historyKeymap,
      ...searchKeymap,
      ...foldKeymap,
    ]),
    json(),
    syntaxHighlighting(jsonHighlightStyle),
    inlineHighlightPlugin,
    editorTheme,
    EditorView.lineWrapping,
    EditorState.readOnly.of(true),
  ];
}
