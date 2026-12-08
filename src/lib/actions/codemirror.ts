import { json } from "@codemirror/lang-json";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { basicSetup } from "codemirror";

export interface JsonEditorParams {
  value: string;
  onchange: (value: string) => void;
}

const theme = EditorView.theme({
  "&": {
    height: "100%",
    backgroundColor: "transparent",
    color: "var(--foreground)",
    fontSize: "0.78rem",
  },
  ".cm-scroller": {
    overflow: "auto",
  },
  ".cm-content": {
    fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
    padding: "1rem",
  },
  ".cm-gutters": {
    backgroundColor: "transparent",
    border: "none",
    color: "var(--muted-foreground)",
  },
  ".cm-activeLine": {
    backgroundColor: "color-mix(in oklch, var(--muted) 45%, transparent)",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent",
  },
  "&.cm-focused": {
    outline: "none",
  },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
    backgroundColor: "color-mix(in oklch, var(--primary) 25%, transparent)",
  },
  ".cm-cursor": {
    borderLeftColor: "var(--primary)",
  },
});

export function jsonEditor(node: HTMLElement, params: JsonEditorParams) {
  let current = params;

  const view = new EditorView({
    parent: node,
    state: EditorState.create({
      doc: current.value,
      extensions: [
        basicSetup,
        json(),
        theme,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": "JSON 输入" }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            current.onchange(update.state.doc.toString());
          }
        }),
      ],
    }),
  });

  return {
    update(next: JsonEditorParams) {
      current = next;
      const nextValue = next.value;
      if (nextValue !== view.state.doc.toString()) {
        view.dispatch({
          changes: {
            from: 0,
            to: view.state.doc.length,
            insert: nextValue,
          },
        });
      }
    },
    destroy() {
      view.destroy();
    },
  };
}
