import { Laptop, Moon, Sun } from 'lucide-react';
import { type ThemePref, useThemeStore } from '@/stores/useThemeStore';
import { cn } from '@/lib/utils';

const OPTIONS: { id: ThemePref; label: string; Icon: typeof Moon }[] = [
  { id: 'ebene', label: 'Ébène', Icon: Moon },
  { id: 'ivoire', label: 'Ivoire', Icon: Sun },
  { id: 'auto', label: 'Auto', Icon: Laptop },
];

export function ThemeSwitcher() {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  return (
    <div
      role="group"
      aria-label="Thème d'affichage"
      className="inline-flex items-center rounded-full border border-line bg-surface p-0.5"
    >
      {OPTIONS.map(({ id, label, Icon }) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => setTheme(id)}
            title={label}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
              active
                ? 'bg-accent text-accent-fg'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="size-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
