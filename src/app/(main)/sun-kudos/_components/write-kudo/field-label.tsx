import type { ReactNode } from "react";
import { LABEL_CLASS } from "./write-kudo-styles";

type FieldLabelProps = { id?: string; htmlFor?: string; required?: boolean; className?: string; children: ReactNode };

export function FieldLabel({ id, htmlFor, required, className = "", children }: FieldLabelProps) {
  return (
    <label id={id} htmlFor={htmlFor} className={`${LABEL_CLASS} ${className}`}>
      {children}
      {required ? (
        <span aria-hidden="true" className="ml-0.5 align-top text-base leading-5 font-bold text-[#CF1322]">
          *
        </span>
      ) : null}
    </label>
  );
}
