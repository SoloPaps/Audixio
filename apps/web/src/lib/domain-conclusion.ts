import { t } from '../i18n/index.js';
import { domainSentence } from './domains.js';
import { levelForScore } from './score.js';

/** Conclusion affichée. Un domaine non testé n’en a pas. */
export function hubConclusion(input: {
  locked: boolean;
  score: number | null;
  summary: string;
  detail: string;
}): string | null {
  if (input.locked) return input.detail;
  if (input.score === null) return null;
  return input.summary;
}

export function shownConclusion(level: string, text: string): string | null {
  if (level === 'untested') return null;
  return text;
}

export type FindingGroup = 'crit' | 'fix' | 'ok' | 'untested';

/** Groupe d’un constat. Non testé : ni problème, ni correction à demander. */
export function findingGroup(status: string, severity: number): FindingGroup {
  if (status === 'untested') return 'untested';
  if (status === 'pass') return 'ok';
  return status === 'fail' && severity >= 4 ? 'crit' : 'fix';
}

/** Chapeau du domaine. Aucun chiffre qui ne vienne d’une mesure. */
export function domainLede(
  level: string,
  sentence: string,
  checked?: number,
): string | null {
  // Retest C15 : aucun contrôle relevé dans ce domaine, pas de texte de problème.
  if (checked === 0) return shownConclusion(level, t('domaine.nothing'));
  return shownConclusion(level, sentence);
}

/** Résumé court d’un domaine sur le hub du rapport : il suit la note. */
export function hubSummary(id: string, score: number | null): string {
  return domainSentence(id, levelForScore(score));
}
