import type { ReactNode } from "react";

type KudoSectionHeaderProps = {
  subtitle: string;
  title: string;
  actions?: ReactNode;
};

export function KudoSectionHeader({ subtitle, title, actions }: KudoSectionHeaderProps) {
  return (
    <div className="flex flex-col">
      <p className="text-xl leading-8 font-bold text-white md:text-2xl">{subtitle}</p>
      <div className="mt-4 h-px w-full bg-[#2E3940]" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl leading-10 font-bold tracking-[-0.25px] text-[#FFEA9E] sm:text-4xl sm:leading-[44px] md:text-[57px] md:leading-16">
          {title}
        </h2>
        {actions}
      </div>
    </div>
  );
}
