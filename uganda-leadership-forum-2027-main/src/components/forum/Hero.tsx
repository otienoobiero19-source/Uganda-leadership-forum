import { useEffect, useState } from "react";
import { CalendarDays, GraduationCap, MapPin, Pause, Play } from "lucide-react";
import { PHOTOS } from "@/lib/photos";
import { useSlideshow } from "@/hooks/use-slideshow";
import { Logo, PhotoSlide } from "./Photo";

// 20 March 2027, 09:00 East Africa Time
const EVENT_START = Date.parse("2027-03-20T09:00:00+03:00");

function useCountdown(target: number) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) return null;
  const s = Math.max(0, Math.floor((target - now) / 1000));
  return {
    Days: Math.floor(s / 86400),
    Hours: Math.floor((s % 86400) / 3600),
    Mins: Math.floor((s % 3600) / 60),
    Secs: s % 60,
  };
}

function Countdown() {
  const left = useCountdown(EVENT_START);
  const units = ["Days", "Hours", "Mins", "Secs"] as const;
  return (
    <div
      role="timer"
      aria-label="Time left until the forum starts"
      className="grid w-full max-w-md grid-cols-4 gap-2 sm:gap-3"
    >
      {units.map((unit) => (
        <div key={unit} className="rounded-lg border border-line bg-card/85 px-2 py-3 text-center backdrop-blur-sm">
          <div className="display text-3xl font-bold tabular-nums text-gold sm:text-4xl">
            {left ? String(left[unit]).padStart(2, "0") : "--"}
          </div>
          <div className="eyebrow mt-1.5 text-[0.65rem] text-muted-foreground">
            {unit}
          </div>
        </div>
      ))}
    </div>
  );
}

const FAN_ANGLES = [-44, -22, 0, 22, 44];

/** Tapered gold and lime bars, fanned like exclamation marks. */
function BarStrip() {
  return (
    <div
      aria-hidden="true"
      className="bar-strip pointer-events-none absolute inset-y-0 right-0 flex w-24 flex-col justify-around overflow-hidden opacity-20 md:w-44 md:opacity-60"
    >
      {Array.from({ length: 7 }, (_, row) => (
        <svg key={row} viewBox="0 0 160 150" className="w-full shrink-0">
          {FAN_ANGLES.map((angle, i) => (
            <g
              key={angle}
              transform={`rotate(${angle} 80 168)`}
              className={(i + row) % 2 === 0 ? "fill-gold" : "fill-lime"}
            >
              <polygon points="71,14 89,14 83,112 77,112" />
              <circle cx="80" cy="128" r="6" />
            </g>
          ))}
        </svg>
      ))}
    </div>
  );
}

export function Hero() {
  const { index, setIndex, playing, toggle } = useSlideshow(PHOTOS.length, 5000);

  return (
    <header className="relative isolate flex min-h-[92svh] flex-col overflow-hidden">
      <div className="absolute inset-0 -z-10">
        {PHOTOS.map((src, i) => (
          <PhotoSlide key={src} src={src} slot={i} active={i === index} priority={i === 0} zoom />
        ))}
        <div className="hero-overlay absolute inset-0" />
        <BarStrip />
      </div>

      <div className="safe-x relative mx-auto flex w-full max-w-6xl items-center justify-between gap-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <Logo className="h-9 min-w-0 object-contain object-left sm:h-12 md:h-14" />
        <nav aria-label="Quick links" className="flex shrink-0 items-center gap-2">
          <a
            href="#register"
            className="display rounded-full border border-gold bg-background/60 px-4 py-2 text-xs font-semibold text-gold sm:px-5 sm:py-2.5 sm:text-sm backdrop-blur-sm transition-colors hover:bg-gold hover:text-ink focus-visible:bg-gold focus-visible:text-ink focus-visible:outline-hidden"
          >
            Pre-register
          </a>
        </nav>
      </div>

      <div className="safe-x relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center pb-24 pt-10 md:pr-48">
        <p className="eyebrow inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs text-gold backdrop-blur-sm">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
          Pre-registration open
        </p>

        <h1 className="display mt-6 font-extrabold leading-[0.98]">
          <span className="block text-[clamp(3.25rem,13vw,7.5rem)]">Uganda</span>
          <span className="block text-[clamp(1.9rem,7.6vw,4.5rem)] text-gold">Leadership Forum</span>
        </h1>

        <div aria-hidden="true" className="mt-7 h-1 w-20 rounded-full bg-gold" />

        <p className="mt-5 max-w-xl text-lg font-medium text-foreground/90 sm:text-xl">
          Africa Unlocked: Liberty, Leadership and Opportunity
        </p>

        <ul className="mt-7 flex flex-wrap items-center gap-2.5 text-sm font-medium">
          {[
            { Icon: CalendarDays, text: "20 March 2027" },
            { Icon: MapPin, text: "Kampala, UGANDA" },
            { Icon: GraduationCap, text: "University students & young leaders" },
          ].map(({ Icon, text }) => (
            <li
              key={text}
              className="flex items-center gap-2 rounded-full border border-line bg-card/75 px-4 py-2 backdrop-blur-sm"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0 text-gold" />
              {text}
            </li>
          ))}
        </ul>

        <div className="mt-9 flex flex-col gap-8">
          <a href="#register" className="btn-gold w-fit">
            Secure my spot
          </a>
          <Countdown />
        </div>
      </div>

      <div className="absolute bottom-8 right-[max(1.25rem,env(safe-area-inset-right))] flex items-center gap-3">
        <div className="flex items-center gap-0.5">
          {PHOTOS.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1} of ${PHOTOS.length}`}
              aria-current={i === index}
              className="group flex h-8 items-center px-0.5 focus-visible:outline-2 focus-visible:outline-gold"
            >
              <span
                className={`block h-1 transition-all ${
                  i === index ? "w-6 bg-gold" : "w-3 bg-foreground/45 group-hover:bg-foreground"
                }`}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
          className="flex size-8 items-center justify-center rounded-full border border-foreground/50 bg-background/60 text-foreground transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
        >
          {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
        </button>
      </div>

      <div aria-hidden="true" className="stripe-band absolute inset-x-0 bottom-0" />
    </header>
  );
}
