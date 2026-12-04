import Link from 'next/link';
import Image from 'next/image';
import {ArrowUp, ArrowUpRight} from 'lucide-react';
import {absolute, asset, copy, href, navLabel, origin, projects, services, type Locale} from '@/content/site';
import {Header, Languages} from './header';
import {PageMotion} from './interaction';
import {About, ButtonLink, Hero, Process, ProjectInquiry, Services, Why, Work} from './sections';

const navPages = ['work', 'services', 'about', 'start-a-project', 'contact', 'privacy'];

function Breadcrumb({locale, page}: {locale: Locale; page: string}) {
  const t = copy[locale];
  const project = projects.find(item => page === 'work/' + item.id);
  const items = [{name: t.ui[7], to: ''}, ...(project ? [{name: t.nav[0], to: 'work'}] : []),
    {name: project?.title || t.nav[navLabel(page)], to: page}];
  const schema = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((item, index) => ({
    '@type': 'ListItem', position: index + 1, name: item.name, item: absolute(locale, item.to),
  }))};
  return <nav className="breadcrumb" aria-label={t.ui[7]}>
    <ol>{items.map((item, index) => <li key={item.to}>{index === items.length - 1
      ? <span aria-current="page">{item.name}</span> : <Link prefetch={false} href={href(locale, item.to)}>{item.name}</Link>}</li>)}</ol>
    {origin && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema).replace(/</g, '\\u003c')}}/>}
  </nav>;
}

function Footer({locale, page}: {locale: Locale; page: string}) {
  const t = copy[locale];
  const year = new Intl.NumberFormat(locale, {useGrouping: false}).format(new Date().getUTCFullYear());
  return <footer className="footer">
    <div className="section-inner">
      <div className="footer-grid">
        <div className="footer-origin"><p className="eyebrow"><i/>{t.ui[5]}</p><Link prefetch={false} className="footer-cta" href={href(locale, 'start-a-project')}>{t.nav[3]} <ArrowUpRight size={24}/></Link></div>
        <nav className="footer-nav" aria-label="Kooding">{navPages.slice(0, 5).map((slug, index) => <Link prefetch={false} key={slug} href={href(locale, slug)}>{t.nav[index]}</Link>)}</nav>
        <nav className="footer-nav" aria-label={t.nav[1]}>{services.map((service, index) => <Link prefetch={false} key={service} href={href(locale, 'services') + '#' + service}>{t.serviceItems[index][0]}</Link>)}</nav>
        <div className="footer-controls"><Languages locale={locale} page={page}/><Link prefetch={false} href="#top" className="top-link" aria-label={t.ui[4]}><ArrowUp size={21}/></Link></div>
      </div>
      <Link prefetch={false} href={href(locale)} className="footer-wordmark" aria-label="Kooding">
        {/* eslint-disable-next-line @next/next/no-img-element -- All source widths are generated locally for static hosting. */}
        <img src={asset('assets/logo-transparent.png')} width={1748} height={451} sizes="90vw" loading="lazy" decoding="async" alt="Kooding"
          srcSet={asset('assets/logo-transparent-340.webp') + ' 340w, ' + asset('assets/logo-transparent-760.webp') + ' 760w, ' + asset('assets/logo-transparent.png') + ' 1748w'}/>
      </Link>
      <div className="footer-base"><small>© {year} <bdi>Kooding.</bdi> {t.ui[6]}</small><Link prefetch={false} href={href(locale, 'privacy')}>{t.nav[5]}</Link></div>
    </div>
  </footer>;
}

function CaseStudy({locale, page}: {locale: Locale; page: string}) {
  const t = copy[locale];
  const index = projects.findIndex(project => page === 'work/' + project.id);
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const [category, status, overview, objectives, features, alt] = t.projects[index];
  return <article className="case-study light">
    <div className="section-inner">
      <div className="case-intro">
        <p className="eyebrow"><i/>{status}</p>
        <h1 className="display" lang="en" dir="ltr" id="main" tabIndex={-1}>{project.title}</h1>
        <p className="intro">{category}</p>
        <a className="button button-outline" href={project.url} target="_blank" rel="noopener noreferrer">{t.work[8]} <ArrowUpRight size={17}/></a>
      </div>
      <figure className="case-cover">
        <div className={"case-cover-visual" + (project.id === 'senso' ? " case-cover-full" : "")}>
          <Image src={asset(project.cover)} width={1448} height={1086} sizes="(max-width: 760px) 100vw, 90vw" alt={alt} loading="eager"/>
        </div>
        <figcaption>{t.work[7]}</figcaption>
      </figure>
      <div className="case-text">
        <section><h2>{t.work[10]}</h2><p>{overview}</p></section>
        <section><h2>{t.work[11]}</h2><p>{objectives}</p></section>
        <section><h2>{t.work[12]}</h2><ul>{features.split('|').map(feature => <li key={feature}>{feature}</li>)}</ul></section>
      </div>
      <Link prefetch={false} href={href(locale, 'work/' + next.id)} className="next-project"><span>{t.work[9]}</span><bdi>{next.title}</bdi><ArrowUpRight size={32}/></Link>
    </div>
  </article>;
}

function Contact({locale}: {locale: Locale}) {
  const t = copy[locale];
  return <section className="contact light"><div className="section-inner editorial-split">
    <div><p className="eyebrow"><i/>{t.contact[0]}</p><h1 className="display" id="main" tabIndex={-1}>{t.contact[1]}</h1></div>
    <div><p className="intro">{t.contact[2]}</p><ButtonLink to={href(locale, 'start-a-project')}>{t.nav[3]}</ButtonLink></div>
  </div></section>;
}

function Privacy({locale}: {locale: Locale}) {
  const t = copy[locale];
  const [title, intro, ...points] = t.privacy;
  return <section className="privacy light"><div className="section-inner">
    <p className="eyebrow"><i/>{intro}</p><h1 className="display" id="main" tabIndex={-1}>{title}</h1>
    <div className="privacy-copy">{points.filter((_, index) => index % 2 === 0).map((label, index) => (
      <section key={label}><h2>{label}</h2><p>{points[index * 2 + 1]}</p></section>
    ))}<Link prefetch={false} href={href(locale, 'contact')}>{t.nav[4]} <ArrowUpRight size={15}/></Link></div>
  </div></section>;
}

function Content({locale, page}: {locale: Locale; page: string}) {
  switch (page) {
    case 'work': return <Work locale={locale} standalone/>;
    case 'services': return <><Services locale={locale} standalone/><Process locale={locale}/></>;
    case 'about': return <><About locale={locale} standalone/><Why locale={locale}/><Process locale={locale}/></>;
    case 'start-a-project': return <ProjectInquiry locale={locale} standalone/>;
    case 'contact': return <Contact locale={locale}/>;
    case 'privacy': return <Privacy locale={locale}/>;
    case '': return <><Hero locale={locale}/><Work locale={locale}/><About locale={locale}/>
      <Services locale={locale}/><Process locale={locale}/><Why locale={locale}/><ProjectInquiry locale={locale}/></>;
    default: return <CaseStudy locale={locale} page={page}/>;
  }
}

export function SitePage({locale, page}: {locale: Locale; page: string}) {
  const structure = {'@context': 'https://schema.org', '@type': 'Organization', name: 'Kooding',
    url: absolute('fa'), logo: absolute('fa') + 'assets/logo-transparent.png'};
  return <div key={locale + page} className={'site-shell' + (page ? ' interior' : '')}>
    {page && <><Header locale={locale} page={page} labels={copy[locale].nav}/><Breadcrumb locale={locale} page={page}/></>}
    <main>
      <Content locale={locale} page={page}/>
      <PageMotion hero={!page}/>
    </main>
    <Footer locale={locale} page={page}/>
    {origin && !page && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(structure).replace(/</g, '\\u003c')}}/>}
  </div>;
}
