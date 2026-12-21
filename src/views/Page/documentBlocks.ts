import type { EditorPartialBlock } from '~/components/Editor';

type Blocks = EditorPartialBlock[];

/** Local `blob:` addresses only work in this tab, so an image still uploading is kept as an empty image block. */
export function withoutBlobUrls(blocks: Blocks): Blocks {
  let changed = false;
  const cleaned = blocks.map((block) => {
    const props = block.props as { url?: unknown } | undefined;
    const isBlob = typeof props?.url === 'string' && props.url.startsWith('blob:');
    const children = block.children && withoutBlobUrls(block.children);
    if (!isBlob && children === block.children) return block;
    changed = true;
    return { ...block, children, props: isBlob ? { ...props, url: '' } : props } as EditorPartialBlock;
  });
  return changed ? cleaned : blocks;
}

/** Equal as JSON, whatever the order of the keys. */
function isSame(a: unknown, b: unknown): boolean {
  if (a === b || (a ?? null) === (b ?? null)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && a.length !== (b as unknown[]).length) return false;
  const [left, right] = [a as Record<string, unknown>, b as Record<string, unknown>];
  return [...new Set([...Object.keys(left), ...Object.keys(right)])].every((key) => isSame(left[key], right[key]));
}

const isEmptyParagraph = ({ type, content, children }: EditorPartialBlock) =>
  type === 'paragraph' && !content?.length && !children?.length;

/** Without the empty paragraphs the editor keeps at the end by itself. */
const trimEnd = (blocks: Blocks) => blocks.slice(0, blocks.findLastIndex((block) => !isEmptyParagraph(block)) + 1);

export const isSameDocument = (a: Blocks, b: Blocks) => a === b || isSame(trimEnd(a), trimEnd(b));
