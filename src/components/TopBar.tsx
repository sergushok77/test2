import { EVENTS } from "../data";
import { Logo } from "../ui";

function Ecg() {
  return (
    <svg viewBox="0 0 120 20" className="hidden sm:block w-[92px] h-4 text-mint/70" fill="none" aria-hidden>
      <path
        d="M0 11h18l4-6 5 12 4-9 3 3h14l4-5 5 9 4-7 3 3h20l4-6 5 12 4-9 3 3h18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ecg-path"
      />
    </svg>
  );
}

export function TopBar() {
  return (
    <div className="sticky top-0 z-50">
      <div className="bg-bg/85 backdrop-blur-md border-b border-white/8">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo className="w-8 h-8 text-fog/70" />
            <div className="leading-tight">
              <div className="font-display text-[13px] font-bold tracking-[0.18em] text-fog">
                ПУЛЬС<span className="text-mint">·</span>НЕДЕЛИ
              </div>
              <div className="text-[10.5px] text-dim tracking-wide">маркетинг · операционная сводка</div>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <Ecg />
            <span className="hidden md:inline font-mono text-[10.5px] text-dim tracking-wider">
              GA4 · МЕТРИКА · AMOCRM
            </span>
            <div className="flex items-center gap-2">
              <span className="relative inline-flex w-2 h-2 rounded-full bg-mint text-mint pulse-dot" />
              <span className="font-mono text-[11px] font-bold tracking-[0.25em] text-mint">LIVE</span>
            </div>
            <span className="hidden sm:inline text-xs text-mute">обновлено 2 мин назад</span>
          </div>
        </div>
      </div>

      {/* бегущая строка событий */}
      <div className="ticker bg-panel2/95 backdrop-blur border-b border-white/8 overflow-hidden" aria-label="Лента событий">
        <div className="ticker-track py-1.5">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-11" aria-hidden={dup === 1}>
              {EVENTS.map((e, i) => {
                const [time, ...rest] = e.split(" — ");
                return (
                  <span key={`${dup}-${i}`} className="flex items-center gap-2.5 whitespace-nowrap font-mono text-[11px] text-mute">
                    <span className="w-1 h-1 rounded-full bg-mint/70 shrink-0" />
                    <span className="text-dim">{time}</span>
                    <span>{rest.join(" — ")}</span>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
