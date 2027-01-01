'use client';

import { useId } from 'react';
import { useInView } from '@/lib/hooks/useInView';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { cn } from '@/lib/utils/cn';

// Arc d’origine : rayon 48, départ à 281° et balayage de 34 %.
const SWOOSH_PATH = 'M 59.159 2.882 A 48 48 0 0 1 84.876 82.980';

interface ScoreArcProps {
  /** Valeur 0–100 (sémantique : utilisée pour le variant ring). */
  value: number;
  /**
   * 'swoosh' (défaut) : la virgule exacte de l'app — départ ligne du label,
   * bouge à droite du score, retour sous le delta, fondu aux deux extrémités.
   * 'ring' : anneau de progression (session Focus).
   */
  variant?: 'swoosh' | 'ring';
  /** Portion du ring dessinée (0–100), variant ring uniquement. */
  sweep?: number;
  className?: string;
  strokeWidth?: number;
  /** Délai de dessin (ms). */
  delay?: number;
  /** Durée de transition lors d’un changement de valeur du ring. */
  valueDuration?: number;
}

/**
 * Jauge Charbon — reproduit le trait bleu électrique des captures :
 * trait lumineux qui arrive de la gauche puis dessine la courbe.
 * Se dessine à l'entrée dans le viewport ;
 * instantané si prefers-reduced-motion.
 */
export function ScoreArc({ value, variant = 'swoosh', sweep, className, strokeWidth = 2.25, delay = 0, valueDuration }: ScoreArcProps) {
  const gradientId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.3 });
  const reduced = useReducedMotion();
  const drawn = reduced || inView;

  const transition = `stroke-dashoffset 1500ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;

  return (
    <div ref={ref} aria-hidden className={cn('pointer-events-none', className)}>
      {variant === 'swoosh' ? (
        <svg viewBox="0 0 100 100" className="score-arc-swoosh h-full w-full">
          <defs>
            <linearGradient
              id={gradientId}
              gradientUnits="userSpaceOnUse"
              gradientTransform="rotate(281 50 50)"
              x1="98"
              y1="50"
              x2="24.3"
              y2="90.5"
            >
              <stop offset="0%" stopColor="#2454A8" stopOpacity="0.45" />
              <stop offset="5%" stopColor="#66A4FF" />
              <stop offset="72%" stopColor="#3B82FF" />
              <stop offset="100%" stopColor="#163463" stopOpacity="0.12" />
            </linearGradient>
          </defs>
          <path
            d={SWOOSH_PATH}
            className={cn('score-arc-trace', drawn && 'score-arc-drawn')}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100 102"
            style={{ transitionDelay: `${delay}ms` }}
          />
          <path
            d={SWOOSH_PATH}
            className={cn('score-arc-tip', inView && !reduced && 'score-arc-tip-running')}
            fill="none"
            stroke="#91C8FF"
            strokeWidth={strokeWidth + 0.6}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="3 110"
            style={{ animationDelay: `${delay}ms` }}
          />
        </svg>
      ) : (
        <svg viewBox="0 0 100 100" className="h-full w-full" style={{ transform: 'rotate(255deg)' }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#66A4FF" />
              <stop offset="55%" stopColor="#3679F0" />
              <stop offset="85%" stopColor="#2454A8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#163463" stopOpacity="0.12" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${Math.max(0, Math.min(100, sweep ?? value))} 100`}
            strokeDashoffset={drawn ? 0 : 100}
            style={{ transition: valueDuration ? transition + `, stroke-dasharray ${valueDuration}ms cubic-bezier(0.33, 0.67, 0.67, 1)` : transition }}
          />
        </svg>
      )}
    </div>
  );
}
