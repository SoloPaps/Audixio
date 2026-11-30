import type { accueilFr } from './accueil-fr.js';

/** Anglais de l’accueil (maquette v4), recopié clé pour clé dans dictionnaire-en.json. */
export const accueilEn: { [K in keyof typeof accueilFr]: string } = {
  'ac.hero.l1': 'Finally understand',
  'ac.hero.l2': 'what’s wrong',
  'ac.hero.l3': 'with your website.',
  'ac.hero.lede':
    'Paste an address. Audixio checks the page and explains each problem in plain English, with what to do and in which order.',
  'ac.hero.fine': 'Free, no account needed.',
  'ac.form.label': 'Address of the site to scan',
  'ac.form.label2': 'Your site address',
  'ac.form.submit': 'Analyze',
  'ac.form.hint': 'Example: example.com',

  'ac.demo.region': 'Demo of an Audixio report on a fictional site',
  'ac.demo.host': 'example.com',
  'ac.demo.fictive': 'Fictional site',
  'ac.demo.fake': 'Fictional data',
  'ac.demo.overview': 'Overview',
  'ac.demo.todo': 'To fix',
  'ac.demo.history': 'History',
  'ac.demo.domains': 'Areas',
  'ac.demo.lockfoot': '3 areas open once the site is verified',
  'ac.demo.list': 'Points to fix',
  'ac.demo.filter': 'Filter',
  'ac.demo.all': 'All',
  'ac.demo.scanning': 'Analyzing the page…',
  'ac.demo.count': '5 points, 2 of them urgent',
  'ac.demo.look': 'The lens',
  'ac.demo.why': 'Why',
  'ac.demo.fix': 'What to do',
  'ac.demo.copy': 'Copy this item',
  'ac.demo.copied': 'Copied',
  'ac.demo.copyfail': 'Can’t copy here',
  'ac.demo.preview': 'Rebuilt preview',
  'ac.demo.drag': 'Move the lens',
  'ac.demo.dragkey': 'Drag',
  'ac.demo.lens':
    'Lens over the preview. Arrow keys move it, Enter picks the point under it.',
  'ac.demo.caption':
    'Demo on a fictional site. The preview is rebuilt: it is not a screenshot.',
  'ac.demo.replay': 'Replay the analysis',

  'ac.sev.urgent': 'Urgent',
  'ac.sev.later': 'Plan ahead',

  'ac.fs.brand': 'Example',
  'ac.fs.tagline': 'Tools for teams',
  'ac.fs.nav1': 'Product',
  'ac.fs.nav2': 'Resources',
  'ac.fs.nav3': 'Contact',
  'ac.fs.cta': 'Get started',
  'ac.fs.h1': 'All your work, in one place.',
  'ac.fs.p':
    'A simple tool to organize your projects, share your files and move forward together.',
  'ac.fs.feat': 'Features',
  'ac.fs.f1': 'Shared projects',
  'ac.fs.f2': 'Automatic reminders',
  'ac.fs.f3': 'Offline access',
  'ac.fs.art': 'This week’s activity',
  'ac.x.absent': 'missing',
  'ac.x.desc': '<meta name="description"> missing',
  'ac.x.html': 'closed by </div>',

  'ac.f1.t': 'The main button leads to an error',
  'ac.f1.where': '“Get started” button',
  'ac.f1.look': 'This link leads to a page that doesn’t exist (404 error).',
  'ac.f1.why': 'Your visitors can’t go any further.',
  'ac.f1.fix': 'Fix the button’s address or put the page back online.',
  'ac.f1.dev':
    'GET /start returns 404. Link of the main header button. Fix the href or add a 301 redirect.',
  'ac.f2.t': 'The page has no title',
  'ac.f2.where': 'Browser tab',
  'ac.f2.look': 'No <title> tag: the address shows instead.',
  'ac.f2.why': 'Google and your visitors can’t tell what the page is about.',
  'ac.f2.fix': 'Add a short title that says what the page offers.',
  'ac.f2.dev': '<title> missing from <head>. Add a short, unique title.',
  'ac.f3.t': 'No description for Google',
  'ac.f3.where': 'Page head',
  'ac.f3.look': 'The description tag doesn’t exist.',
  'ac.f3.why': 'Google picks the text shown under your name on its own.',
  'ac.f3.fix': 'Write two sentences that introduce what you do.',
  'ac.f3.dev':
    '<meta name="description"> missing. Add two sentences that sum up the page.',
  'ac.f4.t': 'An error in the list’s code',
  'ac.f4.where': '“Features” block',
  'ac.f4.look': 'A <p> tag is closed by </div>.',
  'ac.f4.why': 'Some browsers may display this block badly.',
  'ac.f4.fix': 'Pass this point on to whoever manages the site.',
  'ac.f4.dev':
    'Invalid HTML: <p> closed by </div> in the Features block. Replace it with </p>.',
  'ac.f5.t': 'The sitemap can’t be found',
  'ac.f5.where': 'Whole site',
  'ac.f5.look': 'This point is about the whole site, not one spot on the page.',
  'ac.f5.why': 'Google discovers your pages more slowly.',
  'ac.f5.fix': 'Turn on the sitemap in your site builder.',
  'ac.f5.dev': '/sitemap.xml returns 404 and isn’t listed in robots.txt.',

  'ac.manif':
    'A score doesn’t tell you what to do. Audixio shows you what’s wrong, explains why, and gives you the order of the fixes, in plain English.',

  'ac.steps.h': 'From an address to an action plan.',
  'ac.steps.p':
    'No need to be technical. You know what’s wrong, why it matters, and where to start.',
  'ac.s1.h': 'You paste the address',
  'ac.s1.p': 'Nothing to install, and no account for a first analysis.',
  'ac.s2.h': 'Audixio examines the page',
  'ac.s2.p':
    'It checks the links, the code and what Google sees, among others.',
  'ac.s3.h': 'You know what to do',
  'ac.s3.p':
    'Each point says what is wrong and why it matters, urgent ones first. Fixes specific to your site require an account and a verified site.',

  'ac.rep.h': 'One sentence for you. The details for your developer.',
  'ac.rep.p':
    'The problem in plain words, then the technical detail. In your report too, each priority reads both ways.',
  'ac.rep.who': 'Choose who reads the report.',
  'ac.rep.switch': 'Report view',
  'ac.rep.plain': 'For you',
  'ac.rep.dev': 'For the developer',
  'ac.rep.more': 'See a full sample report',
  'ac.rep.verdict':
    'Start by fixing the main button, then give your page a title.',
  'ac.rep.f1':
    'When a visitor clicks “Get started”, they land on an error page. Fix the link or put the page back online.',
  'ac.rep.f2':
    'In Google and in the browser tab, your page shows up with no name. Add a short title that says what you offer.',
  'ac.rep.f3':
    'Google picks the text shown under your page’s name on its own. Write two sentences that introduce what you do.',

  'ac.dom.h': 'What Audixio looks at.',
  'ac.dom.p':
    'Eight areas, each explained without jargon. When a measurement is missing, the report says so instead of making it up.',
  'ac.dom.seo': 'SEO',
  'ac.dom.seo.p': 'How Google understands and shows your page.',
  'ac.dom.perf': 'Performance',
  'ac.dom.perf.p': 'How fast the page shows up, especially on phones.',
  'ac.dom.a11y': 'Accessibility',
  'ac.dom.a11y.p': 'Whether everyone can read and use the page.',
  'ac.dom.sec': 'Security',
  'ac.dom.sec.p': 'Your site’s basic protections.',
  'ac.dom.priv': 'Privacy',
  'ac.dom.priv.p': 'The trackers spotted on the page.',
  'ac.dom.tech': 'Technical quality',
  'ac.dom.tech.p': 'Broken links, code errors, sitemap.',
  'ac.dom.eco': 'Eco-design',
  'ac.dom.eco.p': 'How heavy the page is and what it consumes.',
  'ac.dom.dns': 'DNS and email',
  'ac.dom.dns.p': 'Whether your emails risk ending up in spam.',
  'ac.dom.open': 'Open without an account',
  'ac.dom.partial': 'Automatic, partial measurement',
  'ac.dom.locked': 'Locked until the site is verified',

  'ac.pro.h':
    'For professionals: something to hand over, and something to come back to.',
  'ac.pro.p':
    'A free account gives you a report to export and a partial brief. Prove the site is yours: the report and the brief become complete.',
  'ac.pro.f1': 'A report to hand over',
  'ac.pro.f1.p': 'An export to send to a client or a colleague.',
  'ac.pro.f2': 'Fix brief',
  'ac.pro.f2.p': 'The list of fixes, written for whoever will make them.',
  'ac.pro.f3': 'Your saved sites',
  'ac.pro.f3.p': 'Two sites with a free account, and their latest report.',
  'ac.pro.f4': 'Verified ownership',
  'ac.pro.f4.p': 'It opens the sensitive areas and the full brief.',
  'ac.pro.cta': 'Create a free account',
  'ac.pro.more': 'See pricing',
  'ac.pro.doc': 'Report',
  'ac.pro.doc.h': 'Analysis report',
  'ac.pro.brief.h': 'To fix, in order',
  'ac.pro.brief.p': 'For whoever manages the site.',
  'ac.pro.c1': 'Fix the link of the “Get started” button',
  'ac.pro.c1.p': '/start returns 404',
  'ac.pro.c2': 'Add a title to the home page',
  'ac.pro.c2.p': 'Short and unique',
  'ac.pro.c3': 'Write the description',
  'ac.pro.c3.p': 'Two sentences',
  'ac.pro.c4': 'Fix the tag in the Features block',
  'ac.pro.c4.p': '<p> closed by </div>',

  'ac.faq.h': 'Frequently asked questions',
  'ac.faq.method': 'Read the method',
  'ac.faq.q1': 'Is the analysis free?',
  'ac.faq.a1':
    'Yes. You can analyze a page without creating an account. A free account adds export and keeps the latest report for up to two sites.',
  'ac.faq.q2': 'Do I need technical knowledge?',
  'ac.faq.a2':
    'No. Each point is explained in plain English. The technical detail stays available for whoever makes the fix.',
  'ac.faq.q3': 'Why are some points “not measured”?',
  'ac.faq.a3':
    'Some checks depend on outside tools. When one of them does not answer, Audixio says so rather than making up a result.',
  'ac.faq.q4': 'Why are three areas locked?',
  'ac.faq.a4':
    'Security, privacy and DNS touch on sensitive details. They open with an account, once you prove the site is yours.',
  'ac.faq.q5': 'Does Audixio change my site?',
  'ac.faq.a5':
    'No. It changes nothing on your site. By default the analysis is passive: it reads the page without submitting anything.',
  'ac.faq.robot': 'What the robot reads',

  'ac.end.h': 'See what’s wrong with your site.',
  'ac.end.p': 'An address is all it takes to start.',
};
