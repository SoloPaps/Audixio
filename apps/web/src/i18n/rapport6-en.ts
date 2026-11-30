import type { rapport6Fr } from './rapport6-fr.js';

/** Anglais des clés rp.*. Recopié dans dictionnaire-en.json. */
export const rapport6En: { [K in keyof typeof rapport6Fr]: string } = {
  'rp.tabs.label': 'Report sections',
  'rp.tab.resume': 'Summary',
  'rp.tab.domaines': 'Areas',
  'rp.tab.constats': 'Findings',
  'rp.tab.plan': 'Action plan',
  'rp.tab.brief': 'Brief',
  'rp.tab.imprimer': 'Print / PDF',
  'rp.domaines.title': 'Report areas',
  'rp.domaines.lead': 'Pick an area to read its findings and what to fix.',
  'rp.domaines.locked': 'Reserved',
  'rp.domaines.untested': 'Not tested',
  'rp.constats.title': 'Report findings',
  'rp.constats.lead':
    'Every issue found, with its area. Open one to read the detail and the fix.',
  'rp.constats.empty': 'Nothing to fix in this report.',
  'rp.constats.count': '{n} issues to fix',
  'rp.constats.one': '1 issue to fix',
  'rp.share.choices': 'What do you want to share?',
  'rp.share.link.hint':
    'A read-only page, no account needed, that you can take down.',
  'rp.share.pdf': 'Export as PDF',
  'rp.share.pdf.hint': 'The printable version of the report, to save as PDF.',
  'rp.guide.eyebrow': 'In a few minutes',
  'rp.guide.title': 'How to read this report',
  'rp.guide.note.title': 'The grade',
  'rp.guide.note.text':
    'Each tested area gets a letter from A to F. The overall grade is their average.',
  'rp.guide.prio.title': 'The priorities',
  'rp.guide.prio.text':
    'Issues are ranked from most to least urgent. Start with the first one.',
  'rp.guide.detail.title': 'The detail',
  'rp.guide.detail.text':
    'Each finding says what was measured, why it matters and how to fix it.',
  'rp.verdict': 'Verdict',
  'rp.pin.sr': 'Priority',
  'rp.top.k': 'Priority {n} of {total}',
  'rp.top.keys': 'Use the up and down arrows to move between priorities.',
  'rp.top.switch': 'How to read this priority',
  'rp.top.plain': 'For you',
  'rp.top.dev': 'For the developer',
  'rp.top.effort': 'Estimated time',
  'rp.top.limit': 'Measurement limit',
  'rp.top.steps': 'How to fix',
  'rp.top.check': 'Check',
  'rp.top.open': 'See in {name}',
  'rp.top.pick': 'Pick a priority to see its detail.',
  'rp.top.empty': 'Nothing to fix in the tested domains.',
};
