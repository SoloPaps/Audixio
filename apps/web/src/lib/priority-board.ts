import { t } from '../i18n/index.js';
import { detailAllowed } from './plan-board.js';
import type { ReportRow } from './report-model.js';

/** Détail d’une priorité du hub : seulement des textes déjà reçus et déjà montrés par la page constat. */
type PriorityDetail =
  | { allowed: false }
  | {
      allowed: true;
      why: string;
      limit: string | null;
      effort: string;
      dev: {
        checkId: string;
        steps: string[];
        snippets: (string | null)[];
      } | null;
    };

export function priorityDetail(
  row: ReportRow | undefined,
  locked: boolean,
  verified: boolean,
): PriorityDetail | null {
  if (!row) return null;
  // Même garde que ConstatView : aucun texte d’un domaine fermé n’entre dans le DOM.
  if (!detailAllowed(row.domain ?? '', locked, verified)) {
    return { allowed: false };
  }
  // toFinding met « Rien à changer » quand le catalogue n’a pas d’étapes.
  const noSteps =
    row.steps.length === 0 ||
    (row.steps.length === 1 && row.steps[0] === t('finding.done'));
  return {
    allowed: true,
    why: row.why,
    limit: row.limit?.trim() ? row.limit : null,
    effort: row.effort,
    dev: noSteps
      ? null
      : {
          checkId: row.checkId,
          steps: row.steps,
          snippets: row.snippets ?? [],
        },
  };
}

/** `#prio-N` → N, si N est une priorité affichée. */
export function rankFromHash(hash: string, count: number): number | null {
  const match = /^#prio-(\d+)$/u.exec(hash);
  if (!match) return null;
  const rank = Number(match[1]);
  return rank >= 1 && rank <= count ? rank : null;
}

/** Flèches haut/bas (en boucle), Début, Fin ; autre touche → null. */
export function moveIndex(
  index: number,
  key: string,
  count: number,
): number | null {
  if (count <= 0) return null;
  if (key === 'ArrowDown') return (index + 1) % count;
  if (key === 'ArrowUp') return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}
