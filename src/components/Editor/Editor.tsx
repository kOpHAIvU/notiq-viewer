import '@blocknote/react/style.css';
import './editor.css';

import { en, vi } from '@blocknote/core/locales';
import {
  BlockNoteViewRaw,
  ComponentsContext,
  SuggestionMenuController,
  TableHandlesController,
  useCreateBlockNote,
} from '@blocknote/react';
import { toast } from '@vulh/dsys';
import {
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { useTranslation as useI18next } from 'react-i18next';

import { DARK_MEDIA_QUERY } from '~/constants/theme';
import { IMAGE_ACCEPT } from '~/constants/upload';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { useTranslation } from '~/hooks/useTranslation';
import { useUploadMessage } from '~/hooks/useUploadMessage';
import { resolveImageUrl, toAssetRef } from '~/services/assetUrls';
import { uploadImage } from '~/services/uploadImage';
import { getUploadFailure, validateImage } from '~/utils/uploadFailure';

import { BlockMenu } from './BlockMenu';
import type { BlockChoice } from './blocks';
import { BlockSideMenu } from './BlockSideMenu';
import { dsysComponents } from './dsysComponents';
import { FormattingToolbar } from './FormattingToolbar';
import { ImagePanel } from './ImagePanel';
import { LinkMenu } from './LinkMenu';
import { isAllowedLink } from './links';
import { type EditorBlock, type EditorPartialBlock, schema } from './schema';
import { filterBlocks, insertChoice } from './slashItems';
import { SlashMenu } from './SlashMenu';
import { TouchToolbar } from './TouchToolbar';
import { NotiqUi } from './uiExtension';
import { useBlockLink } from './useBlockLink';
import { useLongPress } from './useLongPress';

export interface EditorHandle {
  /** Puts the cursor in the first block. */
  focusStart: () => void;
  /** The document as Markdown. Loses what Markdown can't say, such as colors. */
  toMarkdown: () => string;
}

export interface EditorProps {
  pageId: string;
  /** The page's title, which names the text box for screen readers. */
  title: string;
  readOnly: boolean;
  /** Read once: give the editor another `key` to show another document. An empty page starts with one empty paragraph. */
  initialBlocks?: EditorPartialBlock[];
  /** Called with the whole document after every change. */
  onChange?: (blocks: EditorBlock[]) => void;
  /** Not `ref`: `next/dynamic` keeps that for itself. */
  handleRef?: Ref<EditorHandle>;
}

const isImage = (file: File) => IMAGE_ACCEPT.split(',').includes(file.type);

/** Files with nothing better to paste: an image copied in Word or Excel also comes as HTML, which wins. */
const getBareFiles = ({ types, files }: DataTransfer) =>
  types.some((type) => type.startsWith('text/') || type === 'blocknote/html') ? [] : [...files];

function EditorView({ pageId, title, readOnly, initialBlocks, onChange, handleRef }: EditorProps) {
  const { t } = useTranslation();
  const getUploadMessage = useUploadMessage();
  const { language } = useI18next().i18n;
  const dark = useMediaQuery(DARK_MEDIA_QUERY);
  const small = useMediaQuery('(max-width: 767px)');
  const touch = useMediaQuery('(max-width: 767px) and (pointer: coarse)');

  const upload = async (file: File) => {
    try {
      const { signal } = new AbortController(); // BlockNote can't cancel an upload
      const { id } = await uploadImage({ pageId, purpose: 'BLOCK', file, signal, onProgress: () => undefined });
      return { props: { url: toAssetRef(id), name: file.name } };
    } catch (error) {
      toast.error(getUploadMessage(file, getUploadFailure(error)));
      throw error;
    }
  };

  const locale = language?.startsWith('vi') ? vi : en;
  const editor = useCreateBlockNote({
    schema,
    initialContent: initialBlocks?.length ? initialBlocks : undefined,
    dictionary: {
      ...locale,
      placeholders: { ...locale.placeholders, default: t('editor.placeholder') },
      codeLanguage: t('editor.codeLanguage'),
    },
    extensions: [NotiqUi()],
    disableExtensions: ['quote-block-shortcuts', 'divider-block-shortcuts'], // NotiqUi has its own
    tables: { headers: true, splitCells: false, cellTextColor: false, cellBackgroundColor: false },
    links: { isValidLink: isAllowedLink },
    tabBehavior: 'prefer-indent',
    trailingBlock: true,
    dropCursor: { color: 'var(--primary)', width: 2 },
    uploadFile: upload,
    // Without a loadable address the image shows as broken, instead of the browser requesting `notiq-asset://…`.
    resolveFileUrl: async (url) => (await resolveImageUrl(url).catch(() => null)) ?? '',
  });

  useBlockLink(editor);
  useImperativeHandle(handleRef, () => ({
    focusStart: () => {
      editor.focus();
      editor.setTextCursorPosition(editor.document[0], 'start');
    },
    toMarkdown: () => editor.blocksToMarkdownLossy(),
  }));
  useEffect(() => {
    const { domElement } = editor;
    domElement?.setAttribute('aria-label', title.trim() || t('page.title.untitled'));
    // Read-only, BlockNote makes it a `document`, which has no lines to edit.
    domElement?.toggleAttribute('aria-multiline', !readOnly);
    if (!readOnly) domElement?.setAttribute('aria-multiline', 'true');
  }, [editor, title, t, readOnly]);

  const longPress = useLongPress((target) => {
    const blockId = target.closest<HTMLElement>('.bn-block[data-id]')?.dataset.id;
    if (!blockId || !touch || readOnly) return;
    editor.blur();
    editor.getExtension(NotiqUi)?.openBlockMenu(blockId);
  });

  // The editor has the first say on a shortcut. What it used must not reach the app's: ⌘D there duplicates the page.
  const keepHandledKeys = (event: KeyboardEvent) => {
    if (event.nativeEvent.defaultPrevented) event.stopPropagation();
  };

  // BlockNote would make a "file" block of these, which documents can't hold.
  const refuseOtherFiles = (event: ClipboardEvent | DragEvent) => {
    const data = 'dataTransfer' in event ? event.dataTransfer : event.clipboardData;
    const refused = getBareFiles(data).find((file) => !isImage(file));
    if (readOnly || !refused) return;
    event.preventDefault();
    event.stopPropagation();
    toast.error(getUploadMessage(refused, { reason: validateImage(refused) ?? 'typeNotAllowed' }));
  };

  return (
    <ComponentsContext value={dsysComponents}>
      <BlockNoteViewRaw
        editor={editor}
        editable={!readOnly}
        theme={dark ? 'dark' : 'light'}
        className="notiq-editor"
        slashMenu={false}
        sideMenu={false}
        formattingToolbar={false}
        linkToolbar={false}
        filePanel={false}
        emojiPicker={false}
        tableHandles={false}
        comments={false}
        onChange={() => onChange?.(editor.document)}
        onKeyDown={keepHandledKeys}
        onPasteCapture={refuseOtherFiles}
        onDropCapture={refuseOtherFiles}
        {...longPress}
      >
        {!readOnly && (
          <>
            <SuggestionMenuController<(query: string) => Promise<BlockChoice[]>>
              triggerCharacter="/"
              getItems={(query) => Promise.resolve(filterBlocks(query, t))}
              suggestionMenuComponent={SlashMenu}
              onItemClick={(choice) => insertChoice(editor, choice)}
            />
            {!small && <BlockSideMenu />}
            {!small && <TableHandlesController />}
            {touch ? <TouchToolbar /> : <FormattingToolbar />}
            <LinkMenu />
            <ImagePanel />
            <BlockMenu pageId={pageId} touch={touch} />
          </>
        )}
      </BlockNoteViewRaw>
    </ComponentsContext>
  );
}

/**
 * The page body (docs/specs/block-editor.md). BlockNote takes its texts once, so another app language starts a new
 * editor with the same document.
 */
export default function Editor({ initialBlocks, onChange, ...props }: EditorProps) {
  const { language } = useI18next().i18n;
  const blocks = useRef(initialBlocks);

  return (
    <EditorView
      key={language}
      {...props}
      // Only read when a new editor starts.
      // eslint-disable-next-line react-hooks/refs
      initialBlocks={blocks.current}
      onChange={(next) => {
        blocks.current = next;
        onChange?.(next);
      }}
    />
  );
}
