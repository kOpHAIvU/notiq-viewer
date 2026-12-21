import { Skeleton } from '@vulh/dsys';

const LINE_WIDTHS = ['w-full', 'w-[92%]', 'w-[96%]', 'w-3/5', 'w-[88%]', 'w-2/5'];

/** Title + six lines, where the page will be. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" className="mx-auto flex w-full max-w-[720px] flex-col gap-4 px-5 pt-16 md:px-6">
      <Skeleton className="mb-4 h-10 w-2/3" />
      {LINE_WIDTHS.map((width) => (
        <Skeleton key={width} className={`h-4 ${width}`} />
      ))}
    </div>
  );
}
