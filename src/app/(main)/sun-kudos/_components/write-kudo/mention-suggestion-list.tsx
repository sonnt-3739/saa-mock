import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import type { MentionState } from "./use-mention-suggestion";
import { SunnerAvatar } from "./sunner-avatar";
import { DROPDOWN_OPTION_CLASS } from "./write-kudo-styles";

type MentionSuggestionListProps = {
  state: MentionState;
  messages: WriteKudoMessages;
  onHover: (index: number) => void;
};

export function MentionSuggestionList({ state, messages, onHover }: MentionSuggestionListProps) {
  if (state.items.length === 0 || !state.rect) return null;
  const left = Math.max(8, Math.min(state.rect.left, window.innerWidth - 328));
  return (
    <ul
      role="listbox"
      aria-label={messages.mentionListLabel}
      style={{ left, top: state.rect.bottom + 4 }}
      className="fixed z-[120] max-h-64 w-80 overflow-y-auto rounded-lg border border-[#998C5F] bg-[#00070C] p-1.5"
    >
      {state.items.map((option, position) => (
        <li
          key={option.id}
          role="option"
          aria-selected={position === state.activeIndex}
          onMouseDown={(event) => event.preventDefault()}
          onMouseMove={() => onHover(position)}
          onClick={() => state.pick(option)}
          className={`${DROPDOWN_OPTION_CLASS} justify-start ${position === state.activeIndex ? "bg-[#FFEA9E1A]" : ""}`}
        >
          <SunnerAvatar url={option.avatarUrl} />
          <span className="min-w-0 flex-1 truncate">{option.name}</span>
        </li>
      ))}
    </ul>
  );
}
