import type {ReactNode} from 'react';
import {notFound} from 'next/navigation';
import {asset, copy, direction, getRoute} from '@/content/site';
import {ClientLocale} from '@/components/client-locale';
import {SiteMotion} from '@/components/interaction';
import '../font-imports';
import '../local-fonts.generated.css';
import '../globals.css';
import '../sections.css';
import '../responsive.css';

export default async function Layout({children, params}: {children: ReactNode; params: Promise<{path?: string[]}>}) {
  const {locale, page, valid} = getRoute((await params).path);
  if (!valid) notFound();
  const t = copy[locale];
  const rtl = direction(locale) === 'rtl';
  return <html lang={locale} dir={direction(locale)}>
    <body id="top">
      {!page && <>
        <link rel="preload" as="image" href={asset(rtl ? 'assets/hero-rtl-mobile.webp' : 'assets/hero-mobile.webp')} media="(max-width: 760px)" fetchPriority="high"/>
        <link rel="preload" as="image" href={asset(rtl ? 'assets/hero-rtl.webp' : 'assets/hero-background.webp')} media="(min-width: 761px)" fetchPriority="high"/>
      </>}
      <ClientLocale locale={locale} home={!page} messages={{navigation: {language: t.ui[0], menu: t.ui[1]}}}>
        <a className="skip" href="#main">{t.ui[3]}</a>
        <SiteMotion/>
        {children}
      </ClientLocale>
    </body>
  </html>;
}

export const metadata = {icons: {icon: asset('assets/icon.svg')}};
