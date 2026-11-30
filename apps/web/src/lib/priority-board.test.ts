import { describe, expect, it } from 'vitest';
import { t } from '../i18n/index.js';
import { moveIndex, priorityDetail, rankFromHash } from './priority-board.js';
import type { ReportRow } from './report-model.js';

function row(over: Partial<ReportRow> = {}): ReportRow {
  return {
    id: 'performance.poids-0',
    status: 'fail',
    severity: 4,
    impact: 3,
    title: 'Pages trop lourdes',
    why: 'Les visiteurs attendent.',
    limit: 'Mesure sur une seule page.',
    effort: '20 min',
    steps: ['Compresser les images', 'Servir du WebP'],
    snippets: [null, '<picture>'],
    checkId: 'performance.poids',
    catalogStatus: 'fail',
    proof: 'Les visiteurs attendent.',
    impactText: null,
    sources: [],
    domain: 'performance',
    ...over,
  };
}

describe('priorityDetail', () => {
  it('reprend les textes déjà reçus pour un domaine ouvert', () => {
    const detail = priorityDetail(row(), false, false);
    expect(detail).toEqual({
      allowed: true,
      why: 'Les visiteurs attendent.',
      limit: 'Mesure sur une seule page.',
      effort: '20 min',
      dev: {
        checkId: 'performance.poids',
        steps: ['Compresser les images', 'Servir du WebP'],
        snippets: [null, '<picture>'],
      },
    });
  });

  it('ne renvoie aucun texte pour un domaine verrouillé ou sensible non vérifié', () => {
    const locked = priorityDetail(row(), true, true);
    const sensitive = priorityDetail(row({ domain: 'securite' }), false, false);
    expect(locked).toEqual({ allowed: false });
    expect(sensitive).toEqual({ allowed: false });
    expect(JSON.stringify(sensitive)).not.toContain('visiteurs');
  });

  it('ouvre un domaine sensible quand le site est vérifié', () => {
    expect(
      priorityDetail(row({ domain: 'securite' }), false, true)?.allowed,
    ).toBe(true);
  });

  it('sans étapes de correction, pas de lecture développeur', () => {
    const detail = priorityDetail(
      row({ steps: [t('finding.done')] }),
      false,
      false,
    );
    expect(detail?.allowed && detail.dev).toBeNull();
  });

  it('sans ligne, rien', () => {
    expect(priorityDetail(undefined, false, false)).toBeNull();
  });
});

describe('rankFromHash', () => {
  it('lit #prio-N dans la plage', () => {
    expect(rankFromHash('#prio-3', 10)).toBe(3);
    expect(rankFromHash('#prio-11', 10)).toBeNull();
    expect(rankFromHash('#prio-0', 10)).toBeNull();
    expect(rankFromHash('#partager', 10)).toBeNull();
    expect(rankFromHash('', 10)).toBeNull();
  });
});

describe('moveIndex', () => {
  it('flèches en boucle, Début et Fin', () => {
    expect(moveIndex(0, 'ArrowDown', 4)).toBe(1);
    expect(moveIndex(3, 'ArrowDown', 4)).toBe(0);
    expect(moveIndex(0, 'ArrowUp', 4)).toBe(3);
    expect(moveIndex(2, 'Home', 4)).toBe(0);
    expect(moveIndex(1, 'End', 4)).toBe(3);
    expect(moveIndex(1, 'Enter', 4)).toBeNull();
  });
});
