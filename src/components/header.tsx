'use client';

import {useEffect, useRef, type KeyboardEvent, type ReactNode} from 'react';
import {useTranslations} from 'next-intl';
import Link from 'next/link';
import Image from 'next/image';
import {ArrowUpRight, ChevronDown, Globe2, Menu, X} from 'lucide-react';
import {asset, direction, href, locales, names, type Locale} from '@/content/site';

function closeOnEscape(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key !== 'Escape' || !event.currentTarget.open) return;
  event.stopPropagation();
  event.currentTarget.open = false;
  event.currentTarget.querySelector('summary')?.focus();
}

export function Languages({locale, page, code = false}: {locale: Locale; page: string; code?: boolean}) {
  const t = useTranslations('navigation');
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (menu.current?.open && !menu.current.contains(event.target as Node)) menu.current.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);
  return <details className="languages" ref={menu} onKeyDown={closeOnEscape}>
    <summary aria-label={t('language') + ' · ' + (code ? locale.toUpperCase() + ' · ' : '') + names[locale]}>
      <Globe2 size={15}/><span lang={code ? 'en' : locale}>{code ? locale.toUpperCase() : names[locale]}</span><ChevronDown size={12}/>
    </summary>
    <ul>{locales.map(lang => <li key={lang}>
      <Link prefetch={false} href={href(lang, page)} lang={lang} dir={direction(lang)} aria-current={lang === locale ? 'true' : undefined}
        onClick={() => {
          try { localStorage.setItem('kooding-language', lang); } catch {}
          if (menu.current) menu.current.open = false;
        }}>{names[lang]}</Link>
    </li>)}</ul>
  </details>;
}

export function Header({locale, page, labels, home = false}: {locale: Locale; page: string; labels: string[]; home?: boolean}) {
  const t = useTranslations('navigation');
  const mobile = useRef<HTMLDetailsElement>(null);
  const links = ['work', 'services', 'about'];
  const navigation = (items: string[], extra?: ReactNode) => <>
    {items.map((item, index) => <Link prefetch={false} key={item} href={href(locale, item)} aria-current={page === item ? 'page' : undefined}
      onClick={() => {if (mobile.current) mobile.current.open = false;}}>{labels[index]}</Link>)}
    {extra}
  </>;
  const inquiry = <Link prefetch={false} className="button button-primary header-cta" href={href(locale, 'start-a-project')}
    onClick={() => {if (mobile.current) mobile.current.open = false;}}>{labels[3]} <ArrowUpRight size={14}/></Link>;
  return <header className={'site-header' + (home ? ' hero-header' : '')} data-hero-nav={home ? '' : undefined}>
    <nav className="desktop-nav" aria-label="Kooding">{navigation(links)}</nav>
    <details className="mobile-nav" ref={mobile} onKeyDown={closeOnEscape}>
      <summary aria-label={t('menu')}><Menu size={23} className="menu-open"/><X size={23} className="menu-close"/></summary>
      <nav aria-label="Kooding">{navigation([...links, 'start-a-project'])}</nav>
    </details>
    <Link prefetch={false} href={href(locale)} className="wordmark" aria-label="Kooding">
      <Image src={asset('assets/logo-transparent-340.webp')} width={132} height={34} alt="Kooding" priority/>
    </Link>
    <div className="header-actions"><Languages locale={locale} page={page} code/>{inquiry}</div>
  </header>;
}
