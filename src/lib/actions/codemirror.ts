import { json } from '@codemirror/lang-json';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { basicSetup } from 'codemirror';

export interface JsonEditorParams {
  value: string;
  onchange: (value: string) => void;
}

const syntax = HighlightStyle.define([
  { tag: tags.propertyName, color: 'var(--foreground)', fontWeight: '600' },
  { tag: tags.string, color: 'var(--primary)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--accent)' },
  { tag: tags.comment, color: 'var(--muted-foreground)', fontStyle: 'italic' },
]);

const theme = EditorView.theme({
  '&': {
    height: '100%',
    backgroundColor: 'transparent',
    color: 'var(--foreground)',
    fontSize: '0.94rem',
  },
  '.cm-scroller': {
    overflow: 'auto',
  },
  '.cm-content': {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    padding: '0.8rem 0.5rem',
  },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--muted-foreground)',
  },
  '.cm-activeLine': {
    backgroundColor: 'color-mix(in oklch, var(--muted) 45%, transparent)',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'transparent',
  },
  '&.cm-focused': {
    outline: 'none',
  },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
    backgroundColor: 'color-mix(in oklch, var(--primary) 25%, transparent)',
  },
  '.cm-cursor': {
    borderLeftColor: 'var(--primary)',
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
        syntaxHighlighting(syntax),
        json(),
        theme,
        EditorView.lineWrapping,
        EditorView.theme({
          '@media (max-width: 700px)': { '&': { fontSize: '1rem' } },
        }),
        EditorView.contentAttributes.of({ 'aria-label': 'JSON 输入' }),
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
