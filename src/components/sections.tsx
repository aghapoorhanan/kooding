import type {ReactNode} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {ArrowDown, ArrowUpRight, Braces, Code2, Handshake, Infinity as InfinityIcon, LayoutTemplate, Plus, ScanLine, ShoppingBag, Target, Wrench} from 'lucide-react';
import {asset, copy, direction, href, number, projects, services, type Locale} from '@/content/site';
import {Header} from './header';
import {Portfolio} from './portfolio';
import {Inquiry} from './inquiry';

export function ButtonLink({to, children, variant = 'primary', magnetic = false}: {to: string; children: ReactNode; variant?: 'primary' | 'outline'; magnetic?: boolean}) {
  return <Link href={to} className={'button button-' + variant} data-hero-cta={magnetic || variant === 'outline' ? '' : undefined}
    data-magnetic={magnetic ? '' : undefined}>{children} {variant === 'primary' && <ArrowUpRight size={17}/>}</Link>;
}

export function Hero({locale}: {locale: Locale}) {
  const t = copy[locale];
  const rtl = direction(locale) === 'rtl';
  const [first, joiner, accent, end, intro, primary, secondary] = t.hero;
  return <div className="hero-wrap">
    <section className="hero" aria-labelledby="main" data-hero>
      <div className="hero-artwork" aria-hidden="true" data-hero-depth>
        <picture className="hero-picture" data-hero-art style={rtl ? {justifyItems:'start'} : undefined}>
          <source media="(max-width: 760px)" srcSet={asset(rtl ? 'assets/hero-rtl-mobile.webp' : 'assets/hero-mobile.webp')}/>
          <img src={asset(rtl ? 'assets/hero-rtl.webp' : 'assets/hero-background.webp')} width={1672} height={941} alt="" fetchPriority="high"/>
        </picture>
      </div>
      <Header locale={locale} page="" labels={t.nav} home/>
      <div className="hero-main">
        <p className="eyebrow hero-label"><i/>{t.ui[5]}</p>
        <h1 id="main" tabIndex={-1} className="display hero-title">
          <span className="mask"><span data-hero-line>{first}</span></span>
          <span className="mask"><span data-hero-line>{joiner && <>{joiner}{' '}</>}<em>{accent}</em>{end}</span></span>
        </h1>
        <p className="hero-intro" data-hero-intro>{intro}</p>
        <div className="hero-actions">
          <ButtonLink to="#selected-work" magnetic>{primary}</ButtonLink>
          <ButtonLink to="#services" variant="outline">{secondary}</ButtonLink>
        </div>
      </div>
      <div className="hero-bottom" data-hero-bottom>
        <nav className="hero-shortcuts" aria-label={t.services[1]}>{t.shortcuts.map((shortcut, index) => (
          <Link key={shortcut} href={href(locale, 'services') + '#' + services[[0, 1, 4][index]]}>
            <span className="shortcut-number">{number(index + 1, locale)}</span><span>{shortcut}</span><ArrowUpRight size={17}/>
          </Link>
        ))}</nav>
        <Link href="#selected-work" className="scroll-link" aria-label={t.ui[2]}><span><ArrowDown size={17}/></span><b>{t.ui[2]}</b></Link>
      </div>
    </section>
  </div>;
}

export function Work({locale, standalone = false}: {locale: Locale; standalone?: boolean}) {
  const t = copy[locale];
  const Title = standalone ? 'h1' : 'h2';
  const cards = projects.map((project, index) => ({
    ...project, category: t.projects[index][0], kind: t.projects[index][1],
    description: t.projects[index][2], alt: t.projects[index][5],
  }));
  return <section className={'work light' + (standalone ? ' standalone-work' : '')} id="selected-work">
    <div className="section-inner">
      <div className="work-heading" data-reveal>
        <div>
          <p className="eyebrow"><i/>{t.work[0]}</p>
          <Title className="display" id={standalone ? 'main' : undefined} tabIndex={standalone ? -1 : undefined}>{t.work[1]} <em>{t.work[2]}</em></Title>
          <p className="intro">{t.work[3]}</p>
        </div>
        {!standalone && <Link className="button button-outline work-all" href={href(locale, 'work')}>{t.work[4]} <ArrowUpRight size={16}/></Link>}
      </div>
      <Portfolio locale={locale} cards={cards} filters={t.filters} label={t.work[5]}/>
      {!standalone && <Link className="button button-outline work-all-mobile" href={href(locale, 'work')}>{t.work[4]} <ArrowUpRight size={16}/></Link>}
    </div>
  </section>;
}

const valueIcons = [InfinityIcon, Braces, Target, Handshake];

export function About({locale, standalone = false}: {locale: Locale; standalone?: boolean}) {
  const t = copy[locale];
  const Title = standalone ? 'h1' : 'h2';
  const [label, brand, accent, rest, intro, cta, plaque] = t.about;
  return <section className={'manifesto dark' + (standalone ? ' standalone-about' : '')} id="about">
    <div className="section-inner">
      <div className="manifesto-grid">
        <div className="manifesto-copy" data-reveal>
          <p className="eyebrow"><i/>{label}</p>
          <Title className="display" id={standalone ? 'main' : undefined} tabIndex={standalone ? -1 : undefined}>
            <span>{brand}</span><span><em>{accent}</em> {rest}</span>
          </Title>
          <p className="intro">{intro}</p>
          <ButtonLink to={href(locale, standalone ? 'start-a-project' : 'about')}>{standalone ? t.nav[3] : cta}</ButtonLink>
        </div>
        <div className="manifesto-art" aria-hidden="true" data-reveal>
          <div className="manifesto-ridge"/>
          <div className="manifesto-blade blade-back"/>
          <div className="manifesto-blade blade-front"/>
          <div className="manifesto-plaque">
            <Image src={asset('assets/logo-transparent-340.webp')} width={156} height={40} alt=""/>
            <span>{plaque.split('|').map(line => <span key={line}>{line}</span>)}</span>
          </div>
        </div>
      </div>
      <ul className="manifesto-values" data-reveal>{t.values.map(([value, description], index) => {
        const Icon = valueIcons[index];
        return <li key={value}><Icon size={28} strokeWidth={1.4}/><h3>{value}</h3><p>{description}</p></li>;
      })}</ul>
    </div>
  </section>;
}

const serviceIcons = [LayoutTemplate, Code2, ShoppingBag, ScanLine, Braces, Wrench];

export function Services({locale, standalone = false}: {locale: Locale; standalone?: boolean}) {
  const t = copy[locale];
  const Title = standalone ? 'h1' : 'h2';
  return <section className="services light" id="services">
    <div className="section-inner editorial-split">
      <div data-reveal>
        <p className="eyebrow"><i/>{t.services[0]}</p>
        <Title className="display" id={standalone ? 'main' : undefined} tabIndex={standalone ? -1 : undefined}>{t.services[1]}</Title>
        <p className="intro">{t.services[2]}</p>
        <ButtonLink to={href(locale, 'start-a-project')} variant="outline">{t.services[3]}</ButtonLink>
      </div>
      <div className="service-list">{t.serviceItems.map(([name, description], index) => {
        const Icon = serviceIcons[index];
        return <details key={name} id={services[index]} name="services" open={index === 0}>
          <summary>
            <span className="service-number">{number(index + 1, locale)}</span><Icon size={24} strokeWidth={1.5}/>
            <span className="service-name">{name}</span><Plus size={22} className="service-plus"/>
          </summary>
          <p>{description}</p>
        </details>;
      })}</div>
    </div>
  </section>;
}

export function Process({locale}: {locale: Locale}) {
  const t = copy[locale];
  return <section className="process dark">
    <div className="section-inner">
      <div className="process-heading" data-reveal>
        <p className="eyebrow"><i/>{t.process[0]}</p>
        <h2 className="display">{t.process[1]}</h2><p className="intro">{t.process[2]}</p>
      </div>
      <ol className="process-list" data-reveal>{t.steps.map(([name, description], index) => (
        <li key={name}><span className="process-number">{number(index + 1, locale)}</span><h3>{name}</h3><p>{description}</p></li>
      ))}</ol>
    </div>
  </section>;
}

export function Why({locale}: {locale: Locale}) {
  const t = copy[locale];
  return <section className="why light">
    <div className="section-inner why-inner" data-reveal>
      <div><p className="eyebrow"><i/>{t.why[0]}</p><h2 className="display">{t.why[1]}</h2></div>
      <p className="intro">{t.why[2]}</p>
    </div>
  </section>;
}

export function ProjectInquiry({locale, standalone = false}: {locale: Locale; standalone?: boolean}) {
  const t = copy[locale];
  const Title = standalone ? 'h1' : 'h2';
  return <section className="inquiry dark" id="inquiry">
    <div className="section-inner editorial-split">
      <div data-reveal><p className="eyebrow"><i/>{t.inquiry.eyebrow}</p>
        <Title className="display" id={standalone ? 'main' : undefined} tabIndex={standalone ? -1 : undefined}>{t.inquiry.title}</Title>
        <p className="intro">{t.inquiry.intro}</p>
      </div>
      <Inquiry locale={locale} text={t.inquiry} serviceNames={t.serviceItems.map(row => row[0])}/>
    </div>
  </section>;
}
