import Image from "next/image";

type HighlightPagerProps = {
  index: number;
  count: number;
  onPrevious: () => void;
  onNext: () => void;
};

const SMALL_ARROW_CLASS =
  "flex size-12 items-center justify-center rounded p-2.5 transition-[opacity,background-color,transform] duration-200 ease-out hover:bg-white/10 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-[#FFEA9E] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:active:scale-100";

export function HighlightPager({ index, count, onPrevious, onNext }: HighlightPagerProps) {
  return (
    <div className="flex h-[52px] items-center justify-center gap-8">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        data-testid="highlight-pager-prev"
        disabled={index === 0}
        onClick={onPrevious}
        className={SMALL_ARROW_CLASS}
      >
        <Image src="/sun-kudos/icon-arrow-left-small.svg" alt="" width={28} height={28} />
      </button>
      <p data-testid="highlight-pager" className="flex items-baseline font-bold">
        <span className="text-[45px] leading-[52px] text-[#FFEA9E]">{index + 1}</span>
        <span className="text-2xl leading-8 text-[#999999]">/{count}</span>
      </p>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        data-testid="highlight-pager-next"
        disabled={index === count - 1}
        onClick={onNext}
        className={SMALL_ARROW_CLASS}
      >
        <Image src="/sun-kudos/icon-arrow-right-small.svg" alt="" width={28} height={28} />
      </button>
    </div>
  );
}
