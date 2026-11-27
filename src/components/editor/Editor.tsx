import { useEffect, useRef, type CSSProperties } from 'react';
import { EditorView } from '@codemirror/view';

import { createEditorState } from './extensions';
import { activeViewRef, editorContext } from './editorContext';
import { editorStates } from '../../core/documents/editorStates';
import { useDocuments } from '../../core/documents/documentStore';
import { useSettings } from '../../core/platform/settings';
import { useUiStore } from '../../app/uiStore';

export function Editor() {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  const activeId = useDocuments((state) => state.activeId);
  const direction = useSettings((state) => state.direction);
  const font = useSettings((state) => state.font);
  const fontSize = useSettings((state) => state.fontSize);
  const lineHeight = useSettings((state) => state.lineHeight);
  const pageWidth = useSettings((state) => state.pageWidth);
  const alignment = useSettings((state) => state.alignment);
  const typewriter = useSettings((state) => state.typewriter);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const view = new EditorView({ parent: host, state: createEditorState('') });
    viewRef.current = view;
    activeViewRef.current = view;
    editorContext.onFlash = (code) => useUiStore.getState().flash(code);

    return () => {
      view.destroy();
      viewRef.current = null;
      activeViewRef.current = null;
    };
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || !activeId) return;

    const previous = editorContext.activeDocId;
    if (previous === activeId) return;

    if (previous) {
      editorStates.set(previous, view.state);
      editorStates.setScroll(previous, view.scrollDOM.scrollTop);
    }

    const next = editorStates.get(activeId) ?? createEditorState('');
    editorContext.activeDocId = activeId;
    view.setState(next);

    const scrollTop = editorStates.getScroll(activeId);
    requestAnimationFrame(() => {
      view.scrollDOM.scrollTop = scrollTop;
    });
    view.focus();
  }, [activeId]);

  const style = {
    '--editor-font': font === 'amiri' ? 'var(--font-amiri)' : 'var(--font-naskh)',
    '--editor-size': `${fontSize}px`,
    '--editor-leading': String(lineHeight),
    '--editor-width': `${pageWidth}ch`,
    '--editor-align': alignment,
  } as CSSProperties;

  return (
    <div
      ref={hostRef}
      className="tap-editor h-full min-h-0"
      data-direction={direction}
      data-typewriter={String(typewriter)}
      style={style}
    />
  );
}