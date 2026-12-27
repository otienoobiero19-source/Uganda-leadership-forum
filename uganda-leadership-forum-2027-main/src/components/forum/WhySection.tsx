import { useReveal } from "@/hooks/use-reveal";

const REASONS = [
  {
    title: "Think freely",
    text: "Engage with the principles of liberty and sharpen critical thinking on challenges facing your community.",
  },
  {
    title: "Lead boldly",
    text: "Practical leadership and advocacy sessions that turn ideas into action.",
  },
  {
    title: "Connect widely",
    text: "Meet fellow young leaders and the Students For Liberty network across Africa.",
  },
  {
    title: "Grow your future",
    text: "Discover opportunities in the SFL movement, from programs to Local Coordinator roles.",
  },
];

export function WhySection() {
  const ref = useReveal<HTMLElement>();

  return (
    <section ref={ref} className="bg-why relative isolate overflow-hidden">
      <div aria-hidden="true" className="topo absolute inset-0 -z-10" />
      <div className="safe-x mx-auto w-full max-w-6xl py-20 sm:py-28">
        <div data-reveal className="max-w-3xl">
          <p className="eyebrow text-xs text-gold sm:text-sm">
            Why you should be there
          </p>
          <h2 className="display mt-4 text-balance text-3xl font-bold leading-[1.1] sm:text-5xl">
            Young Africa is not waiting. <span className="text-gold">It&rsquo;s leading.</span>
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
            A campus-based forum where students, entrepreneurs and activists explore how freedom,
            responsible leadership and open opportunity can build a more prosperous Africa.
          </p>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {REASONS.map((reason, i) => (
            <li
              key={reason.title}
              data-reveal
              style={{ transitionDelay: `${i * 90}ms` }}
              className="why-card relative overflow-hidden rounded-xl border border-line bg-card/90 p-6 pt-8"
            >
              <span aria-hidden="true" className="card-accent" />
              <span aria-hidden="true" className="eyebrow text-xs text-lime">
                0{i + 1}
              </span>
              <h3 className="display mt-3 text-xl font-bold">{reason.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">
                {reason.text}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
