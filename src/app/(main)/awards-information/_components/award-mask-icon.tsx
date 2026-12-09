const MASKS = {
  target: "[mask:url(/icons/target.svg)_center/contain_no-repeat]",
  diamond: "[mask:url(/icons/diamond.svg)_center/contain_no-repeat]",
  license: "[mask:url(/icons/license.svg)_center/contain_no-repeat]",
} as const;

export function AwardMaskIcon({ name, className = "" }: { name: keyof typeof MASKS; className?: string }) {
  return <span aria-hidden="true" className={`inline-block size-6 shrink-0 bg-current ${MASKS[name]} ${className}`} />;
}
