import dynamic from 'next/dynamic';

import { EditorSkeleton } from './EditorSkeleton';

/** BlockNote is large and needs the DOM: its own chunk, loaded only on a page. */
export const Editor = dynamic(() => import('./Editor'), { ssr: false, loading: EditorSkeleton });
export { EditorSkeleton };
export type { EditorHandle } from './Editor';
export type { EditorPartialBlock } from './schema';
