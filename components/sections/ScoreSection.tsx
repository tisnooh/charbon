import { copy } from '@/content';
import { Reveal } from '@/components/motion/Reveal';
import { ScoreDemo } from '@/components/product/ScoreDemo';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { cn, container, sectionPad } from '@/lib/utils/cn';

/**
 * 02 — DISCIPLINE SCORE. La fonctionnalité centrale.
 * Composition inspirée de l'app : grand 84 très fin, arc bleu électrique partiel,
 * comparaison Daily Score vs Discipline Score, "Une bonne journée ne suffit pas."
 */
export function ScoreSection() {
  const s = copy.score;

  return (
    <section id="score" className={cn(sectionPad, 'border-t border-line/60')}>
      <div className={cn(container, 'grid items-center gap-10 lg:grid-cols-[1fr_0.92fr] lg:gap-20')}>
        {/* Colonne éditoriale */}
        <div>
          <SectionHeading label={s.label} title={s.title} titleClassName="text-display-lg">
            <p className="max-w-xl text-body-lg leading-relaxed text-ink-400">{s.body}</p>
          </SectionHeading>

          {/* Comparaison Daily / Discipline */}
          <Reveal delay={220}>
            <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              <div className="bg-coal-900 p-5 md:p-6">
                <p className="eyebrow-muted">{s.dailyTitle}</p>
                <p className="mt-4 text-[0.98rem] leading-relaxed text-ink-400">{s.dailyText}</p>
              </div>
              <div className="relative bg-coal-900 p-5 md:p-6">
                <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-ember-500/70" />
                <p className="eyebrow">{s.disciplineTitle}</p>
                <p className="mt-4 text-[0.98rem] leading-relaxed text-ink-100">{s.disciplineText}</p>
              </div>
            </div>
          </Reveal>

        </div>

        <Reveal delay={200} threshold={0.1}>
          <ScoreDemo />
        </Reveal>
      </div>
    </section>
  );
}
