import { describe, expect, it } from 'vitest';
import { t } from '../i18n/index.js';
import {
  domainLede,
  findingGroup,
  hubConclusion,
  hubSummary,
  shownConclusion,
} from './domain-conclusion.js';
import { domainSentence } from './domains.js';

describe('conclusion de domaine', () => {
  it('n’invente pas une conclusion quand le domaine n’est pas testé', () => {
    expect(
      hubConclusion({
        locked: false,
        score: null,
        summary: 'Le site met un peu trop de temps à s’afficher.',
        detail: 'détail',
      }),
    ).toBeNull();
    expect(
      shownConclusion(
        'untested',
        'La page met près de 3 secondes à s’afficher.',
      ),
    ).toBeNull();
  });

  it('garde la conclusion d’un domaine mesuré et le détail verrouillé', () => {
    expect(
      hubConclusion({
        locked: false,
        score: 70,
        summary: 'Correct.',
        detail: 'détail',
      }),
    ).toBe('Correct.');
    expect(
      hubConclusion({
        locked: true,
        score: null,
        summary: 'secret',
        detail: 'Verrouillé',
      }),
    ).toBe('Verrouillé');
    expect(shownConclusion('improve', 'À améliorer.')).toBe('À améliorer.');
  });
});

describe('findingGroup', () => {
  it('un contrôle non testé n’est ni un problème ni à corriger', () => {
    expect(findingGroup('untested', 4)).toBe('untested');
  });
  it('classe les constats mesurés', () => {
    expect(findingGroup('pass', 4)).toBe('ok');
    expect(findingGroup('fail', 4)).toBe('crit');
    expect(findingGroup('fail', 2)).toBe('fix');
    expect(findingGroup('warn', 4)).toBe('fix');
  });
});

describe('domainLede (bug #70, #98)', () => {
  it('vitesse : aucune durée ni nombre de corrections inventés', () => {
    expect(domainLede('improve', 'Phrase réelle.', 3)).toBe('Phrase réelle.');
  });
  it('reste vide pour un domaine non testé', () => {
    expect(domainLede('untested', 'x', 3)).toBeNull();
  });
  it('retest C15 : aucun constat relevé, « Rien à signaler »', () => {
    expect(domainLede('improve', 'Phrase réelle.', 0)).toBe(
      t('domaine.nothing'),
    );
    expect(t('domaine.nothing')).toBe('Rien à signaler dans ce domaine.');
    expect(domainLede('untested', 'x', 0)).toBeNull();
  });
});

describe('hubSummary (bug #104)', () => {
  it('ne dit pas « pas encore analysé » pour une vie privée notée', () => {
    expect(hubSummary('vie_privee', 80)).not.toContain('pas encore analysé');
    expect(hubSummary('vie_privee', 80)).toBe(t('domain.vie_privee.good'));
  });
  it('garde les résumés des autres domaines', () => {
    expect(hubSummary('seo', 70)).toBe(t('domain.seo.improve'));
  });
  it('le résumé suit la note : 0 ne dit pas « erreurs faciles »', () => {
    expect(hubSummary('qualite', 0)).toBe(domainSentence('qualite', 'problem'));
    expect(hubSummary('qualite', 95)).toBe(domainSentence('qualite', 'good'));
    expect(hubSummary('qualite', 0)).not.toBe(hubSummary('qualite', 95));
  });
});
