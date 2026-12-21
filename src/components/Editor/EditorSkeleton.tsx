import { Skeleton } from '@vulh/dsys';

const LINE_WIDTHS = ['w-full', 'w-[92%]', 'w-3/5'];

export function EditorSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4 pt-2">
      {LINE_WIDTHS.map((width) => (
        <Skeleton key={width} className={`h-4 ${width}`} />
      ))}
    </div>
  );
}
