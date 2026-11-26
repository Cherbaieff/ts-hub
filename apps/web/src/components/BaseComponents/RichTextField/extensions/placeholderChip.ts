import { Node, mergeAttributes } from "@tiptap/core";

export type PlaceholderChipAttrs = {
  from: number;
  to: number;
  name: string;
};

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    placeholderChip: {
      insertPlaceholderChip: (attrs: PlaceholderChipAttrs) => ReturnType;
    };
  }
}

export const PlaceholderChip = Node.create({
  name: "placeholderChip",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      name: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-name"),
        renderHTML: (attributes) => ({ "data-name": attributes.name }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-placeholder-chip]" }];
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-placeholder-chip": "",
        dir: "ltr",
        class:
          "inline-flex rounded-md px-1 font-mono text-xs bg-placeholder-chip text-placeholder-chip-foreground",
      }),
      `{{${node.attrs.name}}}`,
    ];
  },

  renderText({ node }) {
    return `{{${node.attrs.name}}}`;
  },

  addCommands() {
    return {
      insertPlaceholderChip:
        ({ from, to, name }: PlaceholderChipAttrs) =>
        ({ chain }) => {
          return chain()
            .insertContentAt(
              { from, to },
              { type: this.name, attrs: { name } },
            )
            .run();
        },
    };
  },
});
