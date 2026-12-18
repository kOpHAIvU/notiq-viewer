import { cn } from '@vulh/dsys';
import type { CSSProperties } from 'react';

interface IllustrationProps {
  /** A single-color (white) SVG in public/. Its shape is painted with the current text color. */
  src: string;
  width: number;
  height: number;
  className?: string;
}

/**
 * Decorative line-art illustration that follows the theme. The SVGs are white-only, so instead of an <img> (invisible
 * on a light page) the file is used as a CSS mask over a `bg-current` box: color it with any `text-*` token.
 */
export function Illustration({ src, width, height, className }: IllustrationProps) {
  const mask = `url("${src}") center / contain no-repeat`;
  const style: CSSProperties = { width, height, mask, WebkitMask: mask };

  return <div aria-hidden="true" className={cn('max-w-full shrink-0 bg-current', className)} style={style} />;
}
