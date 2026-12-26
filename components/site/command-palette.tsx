"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ComponentType, type KeyboardEvent } from "react";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  CalendarDays,
  Check,
  CornerDownLeft,
  House,
  Languages,
  Layers,
  Mail,
  Monitor,
  Moon,
  PenLine,
  Search,
  Sun,
} from "lucide-react";
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/brand-icons";
import { setLanguage, useI18n } from "@/lib/i18n/client";
import { LANGUAGES, LANGUAGE_LABELS } from "@/lib/i18n/languages";
import { nav, site, type NavKey } from "@/lib/site";
import { fold } from "@/lib/slug";
import { setThemePreference, useThemePreference, type ThemePreference } from "@/lib/theme";
import { Modal } from "./modal";
import { useSite } from "./site-context";

type Group = "navigation" | "actions" | "elsewhere";
type Icon = ComponentType<{ className?: string }>;

type Command = {
  id: string;
  group: Group;
  label: string;
  /** Extra words that should find this command. */
  keywords?: string;
  icon: Icon;
  current?: boolean;
  external?: boolean;
  run: () => void;
};

const GROUPS: Group[] = ["navigation", "actions", "elsewhere"];

const NAV_ICONS: Record<NavKey, Icon> = { home: House, work: Briefcase, writing: PenLine, contact: Mail };

const THEMES: { value: ThemePreference; label: "themeLight" | "themeDark" | "themeSystem"; icon: Icon }[] = [
  { value: "light", label: "themeLight", icon: Sun },
  { value: "dark", label: "themeDark", icon: Moon },
  { value: "system", label: "themeSystem", icon: Monitor },
];

const SOCIAL_ICONS: Record<string, Icon> = { GitHub: GitHubIcon, LinkedIn: LinkedInIcon, X: XIcon };

type CommandPaletteProps = {
  open: boolean;
  /** Changes on every opening, so the search starts empty each time. */
  session: number;
  onClose: () => void;
};

/** ⌘K / Ctrl+K: jump to a page, switch theme or language, book a call. */
export function CommandPalette({ open, session, onClose }: CommandPaletteProps) {
  const { t } = useI18n();
  return (
    <Modal open={open} onClose={onClose} className="palette" label={t.commandMenu}>
      <PaletteBody key={session} onClose={onClose} />
    </Modal>
  );
}

function PaletteBody({ onClose }: { onClose: () => void }) {
  const { t, lang } = useI18n();
  const router = useRouter();
  const { openBooking } = useSite();
  const theme = useThemePreference();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const listId = `${baseId}-list`;

  const commands: Command[] = [
    ...nav.map(
      (item): Command => ({
        id: `nav-${item.key}`,
        group: "navigation",
        label: t[item.key],
        keywords: item.href,
        icon: NAV_ICONS[item.key],
        run: () => router.push(item.href),
      }),
    ),
    {
      id: "nav-projects",
      group: "navigation",
      label: `${t.work} · ${t.liveProjects}`,
      keywords: "projects portfolio products",
      icon: Layers,
      run: () => router.push("/work#projects"),
    },
    {
      id: "nav-certificates",
      group: "navigation",
      label: `${t.work} · ${t.certificates}`,
      keywords: "certificates certifications aws oracle",
      icon: Award,
      run: () => router.push("/work#certificates"),
    },
    {
      id: "book",
      group: "actions",
      label: t.bookCall,
      keywords: "calendly meeting schedule call",
      icon: CalendarDays,
      run: openBooking,
    },
    ...THEMES.map(
      (option): Command => ({
        id: `theme-${option.value}`,
        group: "actions",
        label: `${t.theme}: ${t[option.label]}`,
        keywords: "theme appearance mode",
        icon: option.icon,
        current: theme === option.value,
        run: () => setThemePreference(option.value),
      }),
    ),
    ...LANGUAGES.map(
      (code): Command => ({
        id: `lang-${code}`,
        group: "actions",
        label: `${t.language}: ${LANGUAGE_LABELS[code]}`,
        keywords: `language ${code}`,
        icon: Languages,
        current: lang === code,
        run: () => void setLanguage(code),
      }),
    ),
    ...site.socials.map(
      (social): Command => ({
        id: `social-${social.label}`,
        group: "elsewhere",
        label: social.label,
        keywords: social.handle,
        icon: SOCIAL_ICONS[social.label] ?? ArrowUpRight,
        external: true,
        run: () => window.open(social.href, "_blank", "noopener,noreferrer"),
      }),
    ),
  ];

  const terms = fold(query).split(/\s+/).filter(Boolean);
  const matches = terms.length
    ? commands.filter((command) => {
        const haystack = fold(`${command.label} ${command.keywords ?? ""}`);
        return terms.every((term) => haystack.includes(term));
      })
    : commands;
  // Listed group by group; the keyboard walks this order.
  const ordered = GROUPS.flatMap((group) => matches.filter((command) => command.group === group));
  const activeIndex = Math.min(active, Math.max(ordered.length - 1, 0));
  const activeCommand = ordered[activeIndex];

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>("[data-active]")?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, query]);

  function run(command: Command) {
    onClose();
    command.run();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const count = ordered.length;
    if (event.key === "ArrowDown" && count) {
      event.preventDefault();
      setActive((activeIndex + 1) % count);
    } else if (event.key === "ArrowUp" && count) {
      event.preventDefault();
      setActive((activeIndex - 1 + count) % count);
    } else if (event.key === "Enter" && activeCommand) {
      event.preventDefault();
      run(activeCommand);
    }
  }

  const optionId = (command: Command) => `${baseId}-${command.id}`;

  return (
    <div className="w-[min(40rem,calc(100vw-1.5rem))] overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-lift">
      <div className="flex items-center gap-3 border-b border-line px-4 sm:px-5">
        <Search className="size-[18px] shrink-0 text-subtle" aria-hidden="true" />
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeCommand ? optionId(activeCommand) : undefined}
          aria-label={t.searchPlaceholder}
          placeholder={t.searchPlaceholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          autoComplete="off"
          spellCheck={false}
          className="h-14 w-full bg-transparent text-base outline-none placeholder:text-subtle"
        />
        <kbd className="kbd hidden sm:inline-grid">esc</kbd>
      </div>

      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={t.commandMenu}
        className="max-h-[min(26rem,56vh)] overflow-y-auto overscroll-contain p-2"
      >
        {ordered.length === 0 ? (
          <p className="px-3 py-12 text-center text-sm text-muted">{t.noResults}</p>
        ) : (
          GROUPS.map((group) => {
            const items = ordered.filter((command) => command.group === group);
            if (!items.length) return null;
            return (
              <div key={group} role="group" aria-labelledby={`${baseId}-${group}`} className="pb-1">
                <p id={`${baseId}-${group}`} className="eyebrow px-3 pb-1.5 pt-2.5">
                  {t[group]}
                </p>
                {items.map((command) => {
                  const index = ordered.indexOf(command);
                  const isActive = index === activeIndex;
                  const CommandIcon = command.icon;
                  return (
                    <div
                      key={command.id}
                      id={optionId(command)}
                      role="option"
                      aria-selected={isActive}
                      data-active={isActive ? "" : undefined}
                      className="palette-item"
                      onPointerMove={() => {
                        if (!isActive) setActive(index);
                      }}
                      onClick={() => run(command)}
                    >
                      <span className="palette-icon">
                        <CommandIcon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{command.label}</span>
                      {command.current ? <Check className="size-4 shrink-0 text-accent" aria-hidden="true" /> : null}
                      {command.external ? (
                        <ArrowUpRight className="size-4 shrink-0 text-subtle" aria-hidden="true" />
                      ) : isActive ? (
                        <CornerDownLeft className="size-3.5 shrink-0 text-subtle" aria-hidden="true" />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>

      <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-[0.72rem] text-subtle sm:px-5">
        <span className="flex items-center gap-1.5">
          <kbd className="kbd">↑</kbd>
          <kbd className="kbd">↓</kbd>
          {t.hintNavigate}
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="kbd">↵</kbd>
          {t.hintSelect}
        </span>
        <span className="hidden items-center gap-1.5 sm:flex">
          <kbd className="kbd">esc</kbd>
          {t.hintClose}
        </span>
      </div>
    </div>
  );
}
