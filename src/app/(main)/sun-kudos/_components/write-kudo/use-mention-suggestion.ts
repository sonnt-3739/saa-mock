import Mention from "@tiptap/extension-mention";
import { useRef, useState } from "react";
import { searchSunners } from "@/app/(main)/sun-kudos/write-kudo-actions";
import type { SunnerOption } from "@/lib/kudos/write-kudo-types";

export type MentionState = {
  items: SunnerOption[];
  activeIndex: number;
  rect: DOMRect | null;
  pick: (option: SunnerOption) => void;
};

type RawState = Omit<MentionState, "activeIndex"> & { activeIndex: number };

export function useMentionSuggestion() {
  const [state, setState] = useState<MentionState | null>(null);
  const stateRef = useRef<RawState | null>(null);

  const [extension] = useState(() => {
    const publish = (next: RawState | null) => {
      stateRef.current = next;
      setState(next);
    };
    const open = (props: {
      items: SunnerOption[];
      clientRect?: (() => DOMRect | null) | null;
      command: (attrs: { id: string; label: string }) => void;
    }) =>
      publish({
        items: props.items,
        activeIndex: 0,
        rect: props.clientRect?.() ?? null,
        pick: (option) => props.command({ id: option.id, label: option.name }),
      });

    return Mention.configure({
      HTMLAttributes: { class: "font-bold text-[#E46060]" },
      suggestion: {
        char: "@",
        items: async ({ query }: { query: string }) => {
          try {
            return await searchSunners(query);
          } catch {
            return [];
          }
        },
        render: () => ({
          onStart: open,
          onUpdate: open,
          onExit: () => publish(null),
          onKeyDown: ({ event }: { event: KeyboardEvent }) => {
            const current = stateRef.current;
            if (!current || current.items.length === 0) return false;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              const step = event.key === "ArrowDown" ? 1 : -1;
              const count = current.items.length;
              publish({ ...current, activeIndex: (current.activeIndex + step + count) % count });
              return true;
            }
            if (event.key === "Enter" || event.key === "Tab") {
              current.pick(current.items[current.activeIndex]);
              return true;
            }
            return false;
          },
        }),
      },
    });
  });

  return { extension, state, setActiveIndex: (index: number) => state && setState({ ...state, activeIndex: index }) };
}
