import { cn } from '@vulh/dsys';
import { type ClipboardEvent, type KeyboardEvent, useEffect, useRef } from 'react';

import { useTranslation } from '~/hooks/useTranslation';
import { toTitle } from '~/utils/text';

interface PageTitleProps {
  title: string;
  readOnly: boolean;
  onChange: (title: string) => void;
  onBlur: () => void;
  /** Enter, or ↓ at the end: on to the page body. */
  onLeave: () => void;
}

function placeCaretAtEnd(element: HTMLElement) {
  const selection = window.getSelection();
  selection?.selectAllChildren(element);
  selection?.collapseToEnd();
}

function isCaretAtEnd(element: HTMLElement) {
  const selection = window.getSelection();
  if (!selection?.isCollapsed || !selection.focusNode) return false;
  const rest = document.createRange();
  rest.selectNodeContents(element);
  rest.setStart(selection.focusNode, selection.focusOffset);
  return rest.toString() === '';
}

/** The page's `h1`, edited in place. The DOM owns the text while it has focus; React only writes it from outside. */
export function PageTitle({ title, readOnly, onChange, onBlur, onLeave }: PageTitleProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (element && element.textContent !== title && document.activeElement !== element) element.textContent = title;
  }, [title]);

  // A new page starts with its title.
  useEffect(() => {
    if (ref.current?.isContentEditable && !ref.current.textContent) ref.current.focus();
  }, []);

  const commit = () => {
    const element = ref.current;
    if (!element) return;
    const typed = element.textContent ?? '';
    const next = toTitle(typed);
    if (next !== typed) {
      element.textContent = next;
      placeCaretAtEnd(element);
    } else if (!next) {
      element.replaceChildren(); // browsers leave a <br>, which hides the placeholder
    }
    onChange(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // While an input method is composing (Vietnamese Telex, Japanese…) Enter belongs to it.
    if (event.nativeEvent.isComposing) return;
    if (event.key !== 'Enter' && !(event.key === 'ArrowDown' && isCaretAtEnd(event.currentTarget))) return;
    event.preventDefault();
    onLeave();
  };

  const handlePaste = (event: ClipboardEvent) => {
    event.preventDefault();
    // Deprecated but without a replacement: the only way to insert text that keeps the browser's undo history.
    // eslint-disable-next-line sonarjs/deprecation
    document.execCommand('insertText', false, toTitle(event.clipboardData.getData('text/plain')));
  };

  return (
    // It has content (the DOM owns it, see above) and is interactive while editable.
    // eslint-disable-next-line jsx-a11y/heading-has-content, jsx-a11y/no-noninteractive-element-interactions
    <h1
      ref={ref}
      contentEditable={readOnly ? false : 'plaintext-only'}
      suppressContentEditableWarning
      aria-label={t('page.title.label')}
      data-placeholder={t('page.title.untitled')}
      className={cn(
        'text-3xl leading-tight font-bold wrap-anywhere text-foreground outline-none md:text-[40px]',
        'empty:before:text-muted-foreground/60 empty:before:content-[attr(data-placeholder)]',
      )}
      onInput={(event) => {
        // Rewriting the text mid-composition would break it; `compositionend` follows.
        if (!event.nativeEvent.isComposing) commit();
      }}
      onCompositionEnd={commit}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      onBlur={onBlur}
    />
  );
}
