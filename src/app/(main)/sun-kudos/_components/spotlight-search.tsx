type SpotlightSearchProps = {
  value: string;
  label: string;
  placeholder: string;
  onChange: (value: string) => void;
};

export function SpotlightSearch({ value, label, placeholder, onChange }: SpotlightSearchProps) {
  return (
    <label className="absolute top-[52px] left-4 z-20 flex h-[39px] w-[min(219px,calc(100%-2rem))] items-center gap-[11px] rounded-[46px] border border-[#998C5F] bg-[#FFEA9E1A] px-[11px] transition-colors duration-200 hover:bg-[#FFEA9E33] focus-within:border-[#FFEA9E] focus-within:outline-2 focus-within:outline-[#FFEA9E] motion-reduce:transition-none md:top-[26px] md:left-[25px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/sun-kudos/icon-search.svg" alt="" width={16} height={16} className="size-4 shrink-0" />
      <input
        type="search"
        value={value}
        maxLength={100}
        aria-label={label}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 appearance-none bg-transparent text-[11px] leading-4 font-medium tracking-[0.1px] text-white outline-none placeholder:text-white [&::-webkit-search-cancel-button]:hidden"
      />
    </label>
  );
}
