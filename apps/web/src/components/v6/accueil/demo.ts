import { t } from '../../../i18n/index.js';

/** Données fictives de la démonstration (site example.com). Rien n’est mesuré. */
export type Sev = 'urgent' | 'later';

export interface Finding {
  /** Élément visé par la loupe ; null = tout le site. */
  spot: string | null;
  sev: Sev;
  title: string;
  where: string;
  dom: string;
  look: string;
  why: string;
  fix: string;
  dev: string;
}

export const sevLabel = (sev: Sev): string =>
  sev === 'urgent' ? t('ac.sev.urgent') : t('ac.sev.later');

export function findings(): Finding[] {
  return [
    {
      spot: 'link',
      sev: 'urgent',
      title: t('ac.f1.t'),
      where: t('ac.f1.where'),
      dom: t('ac.dom.tech'),
      look: t('ac.f1.look'),
      why: t('ac.f1.why'),
      fix: t('ac.f1.fix'),
      dev: t('ac.f1.dev'),
    },
    {
      spot: 'title',
      sev: 'urgent',
      title: t('ac.f2.t'),
      where: t('ac.f2.where'),
      dom: t('ac.dom.seo'),
      look: t('ac.f2.look'),
      why: t('ac.f2.why'),
      fix: t('ac.f2.fix'),
      dev: t('ac.f2.dev'),
    },
    {
      spot: 'desc',
      sev: 'later',
      title: t('ac.f3.t'),
      where: t('ac.f3.where'),
      dom: t('ac.dom.seo'),
      look: t('ac.f3.look'),
      why: t('ac.f3.why'),
      fix: t('ac.f3.fix'),
      dev: t('ac.f3.dev'),
    },
    {
      spot: 'html',
      sev: 'later',
      title: t('ac.f4.t'),
      where: t('ac.f4.where'),
      dom: t('ac.dom.tech'),
      look: t('ac.f4.look'),
      why: t('ac.f4.why'),
      fix: t('ac.f4.fix'),
      dev: t('ac.f4.dev'),
    },
    {
      spot: null,
      sev: 'later',
      title: t('ac.f5.t'),
      where: t('ac.f5.where'),
      dom: t('ac.dom.seo'),
      look: t('ac.f5.look'),
      why: t('ac.f5.why'),
      fix: t('ac.f5.fix'),
      dev: t('ac.f5.dev'),
    },
  ];
}
