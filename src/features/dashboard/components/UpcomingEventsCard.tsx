import { ArrowUpRight, CalendarHeart, Gift, MoonStar, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const SEASONAL_EVENTS = [
  {
    key: 'Saint-Valentin',
    title: 'Saint-Valentin',
    subtitle: 'Coffrets duo & pièces gravées',
    icon: CalendarHeart,
  },
  {
    key: 'Korité',
    title: 'Korité',
    subtitle: 'Horlogerie dorée & sacs de cérémonie',
    icon: MoonStar,
  },
  {
    key: 'Tabaski',
    title: 'Tabaski',
    subtitle: 'Collections prestige pour Lui & Elle',
    icon: Sparkles,
  },
  {
    key: 'Noël',
    title: 'Noël',
    subtitle: 'Calendriers & coffrets d’exception',
    icon: Gift,
  },
] as const;

export function UpcomingEventsCard() {
  return (
    <div className="luxe-card space-y-4 p-5">
      <div>
        <p className="eyebrow">Calendrier maison</p>
        <h2 className="display text-2xl">Temps forts saisonniers</h2>
        <p className="text-xs text-muted-foreground">
          Lancez une campagne pré-configurée en un clic.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {SEASONAL_EVENTS.map((ev) => {
          const Icon = ev.icon;
          return (
            <Link
              key={ev.key}
              to={`/promotions?event=${encodeURIComponent(ev.key)}`}
              className="group flex items-start justify-between gap-3 rounded-xl border border-line bg-surface-2/60 p-3.5 transition-colors hover:border-gold/60 hover:bg-surface-2"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-or/15 text-gold">
                  <Icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium group-hover:text-gold">
                    {ev.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{ev.subtitle}</p>
                </div>
              </div>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
