'use client';

import { useEffect, useRef, useState } from 'react';
import { copy } from '@/content';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { cn } from '@/lib/utils/cn';
import { ScoreArc } from './ScoreArc';

const SCORE_DURATION = 1300;

export function ScoreDemo() {
  const s = copy.score;
  const [end, setEnd] = useState(true);
  const value = end ? s.value : s.startValue;
  const reducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const currentValue = useRef(value);

  useEffect(() => {
    const from = currentValue.current;
    if (reducedMotion) {
      currentValue.current = value;
      setDisplayValue(value);
      return;
    }
    if (from === value) return;

    const start = performance.now();
    let frame: number;
    const animate = (now: number) => {
      const progress = Math.min(1, (now - start) / SCORE_DURATION);
      const eased = 1 - (1 - progress) ** 2;
      currentValue.current = from + (value - from) * eased;
      setDisplayValue(Math.round(currentValue.current));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [value, reducedMotion]);

  return (
    <div id="demo" className="relative mx-auto w-full max-w-md scroll-mt-24">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_closest-side,rgba(59,130,255,0.08),transparent)]" />
      <div className="relative">
        <div role="group" aria-label={s.caption} className="grid grid-cols-2 rounded-full border border-line-strong bg-coal-900 p-1">
          {[s.before, s.after].map((label, index) => (
            <button
              type="button"
              key={label}
              aria-pressed={end === (index === 1)}
              onClick={() => setEnd(index === 1)}
              className={cn(
                'min-h-11 rounded-full px-1 text-xs font-medium transition-colors sm:text-sm',
                end === (index === 1) ? 'bg-ember-500 text-coal-950' : 'text-ink-400 hover:text-ink-100',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div className="relative mx-auto my-5 flex aspect-square w-[min(100%,17rem)] flex-col items-center justify-center">
            <ScoreArc variant="ring" value={value} valueDuration={SCORE_DURATION} className="absolute inset-0 overflow-hidden" />
            <span className="sr-only">{value} / 100</span>
            <p aria-hidden className="text-[7rem] font-extralight leading-none tracking-tight text-ember-500 tabular-nums">
              {reducedMotion ? value : displayValue}<span className="text-xl tracking-normal text-ink-400"> / 100</span>
            </p>
            <p className="mt-2 text-[0.65rem] font-medium tracking-widest text-ink-300">{s.caption}</p>
          </div>
          <div className="grid text-base leading-relaxed text-ink-300">
            {[s.plan, s.result].map((text, index) => (
              <p key={text} className={cn('col-start-1 row-start-1', end !== (index === 1) && 'invisible')}>{text}</p>
            ))}
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-500">{s.illustrative}</p>
      </div>
    </div>
  );
}
