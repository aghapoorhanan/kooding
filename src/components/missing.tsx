'use client';

import {useEffect, useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {asset, base, copy, direction, href, isLocale, locales, names, type Locale} from '@/content/site';

export function MissingPage() {
  const [locale, setLocale] = useState<Locale>('fa');
  useEffect(() => {
    const candidate = location.pathname.slice(base.length).split('/')[1] || '';
    if (!isLocale(candidate) || candidate === 'fa') return;
    document.documentElement.lang = candidate;
    document.documentElement.dir = direction(candidate);
    document.title = copy[candidate].missing[0] + ' | Kooding';
    requestAnimationFrame(() => setLocale(candidate));
  }, []);
  const t = copy[locale];
  return <main className="error-page">
    <Link href={href(locale)} aria-label="Kooding"><Image width={137} height={35} src={asset('assets/logo-transparent-340.webp')} alt="Kooding"/></Link>
    <p className="eyebrow" aria-hidden="true">404</p>
    <h1>{t.missing[0]}</h1>
    <p>{t.missing[1]}</p>
    <Link href={href(locale)} className="button button-primary">{t.missing[2]}</Link>
    <ul className="error-languages" aria-label={t.ui[0]}>{locales.filter(lang => lang !== locale).map(lang => (
      <li key={lang} lang={lang} dir={direction(lang)}><Link href={href(lang)} title={copy[lang].missing[2]}>{names[lang]}</Link></li>
    ))}</ul>
  </main>;
}
