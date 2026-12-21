import {
  BlockNoteSchema,
  createBulletListItemBlockSpec,
  createCheckListItemBlockSpec,
  createCodeBlockSpec,
  createDividerBlockSpec,
  createHeadingBlockSpec,
  createImageBlockSpec,
  createNumberedListItemBlockSpec,
  createParagraphBlockSpec,
  createQuoteBlockSpec,
  createTableBlockSpec,
  createToggleListItemBlockSpec,
  defaultProps,
} from '@blocknote/core';
import { createReactBlockSpec } from '@blocknote/react';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import { Icon } from '@vulh/dsys';

import { isAssetRef } from '~/services/assetUrls';

const createCallout = createReactBlockSpec(
  {
    type: 'callout',
    propSchema: { textColor: defaultProps.textColor, backgroundColor: defaultProps.backgroundColor },
    content: 'inline',
  },
  {
    render: ({ contentRef }) => (
      <div className="flex w-full gap-3 rounded-md bg-muted p-4">
        <span contentEditable={false} className="flex h-7 shrink-0 items-center text-muted-foreground">
          <Icon icon={faCircleInfo} className="size-4" />
        </span>
        <div ref={contentRef} className="min-w-0 flex-1" />
      </div>
    ),
  },
);

const LANGUAGES = {
  text: { name: 'Plain text' },
  bash: { name: 'Bash', aliases: ['sh', 'shell'] },
  css: { name: 'CSS' },
  go: { name: 'Go' },
  html: { name: 'HTML' },
  java: { name: 'Java' },
  javascript: { name: 'JavaScript', aliases: ['js', 'jsx'] },
  json: { name: 'JSON' },
  markdown: { name: 'Markdown', aliases: ['md'] },
  python: { name: 'Python', aliases: ['py'] },
  sql: { name: 'SQL' },
  typescript: { name: 'TypeScript', aliases: ['ts', 'tsx'] },
  yaml: { name: 'YAML', aliases: ['yml'] },
};

const imageSpec = createImageBlockSpec();
const parseImage = imageSpec.implementation.parse;
// Drops pasted images we may not store: `data:`, `http:` and local files.
imageSpec.implementation.parse = (element) => {
  const image = parseImage?.(element);
  return image?.url && !isAssetRef(image.url) && !image.url.startsWith('https://') ? undefined : image;
};

const codeSpec = createCodeBlockSpec({ defaultLanguage: 'text', supportedLanguages: LANGUAGES });
const renderCode = codeSpec.implementation.render;
if (renderCode) {
  codeSpec.implementation.render = function render(block, editor) {
    const view = renderCode.call(this, block, editor);
    view.dom.querySelector('select')?.setAttribute('aria-label', String(editor.dictionary.codeLanguage));
    return view;
  };
}

/** The only blocks a document may hold (docs/specs/block-editor.md §6). The backend refuses any other. */
export const schema = BlockNoteSchema.create({
  blockSpecs: {
    paragraph: createParagraphBlockSpec(),
    heading: createHeadingBlockSpec({ levels: [1, 2, 3], allowToggleHeadings: false }),
    quote: createQuoteBlockSpec(),
    divider: createDividerBlockSpec(),
    bulletListItem: createBulletListItemBlockSpec(),
    numberedListItem: createNumberedListItemBlockSpec(),
    checkListItem: createCheckListItemBlockSpec(),
    toggleListItem: createToggleListItemBlockSpec(),
    codeBlock: codeSpec,
    callout: createCallout(),
    table: createTableBlockSpec(),
    image: imageSpec,
  },
});

export type NotiqEditor = typeof schema.BlockNoteEditor;
export type EditorBlock = typeof schema.Block;
export type EditorPartialBlock = typeof schema.PartialBlock;
