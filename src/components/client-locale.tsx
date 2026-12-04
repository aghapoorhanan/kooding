'use client';

import {useEffect, useLayoutEffect, type ReactNode} from 'react';
import {useRouter} from 'next/navigation';
import {NextIntlClientProvider} from 'next-intl';
import {base, direction, href, isLocale, type Locale} from '@/content/site';

export function ClientLocale({locale, home, children, messages}: {
  locale: Locale; home: boolean; children: ReactNode; messages: {navigation: {language: string; menu: string}};
}) {
  const router = useRouter();
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = direction(locale);
  }, [locale]);
  useEffect(() => {
    if (locale !== 'fa' || !home || location.pathname !== base + '/' || location.hash) return;
    try {
      const preference = localStorage.getItem('kooding-language') || '';
      if (preference !== 'fa' && isLocale(preference)) router.replace(href(preference));
    } catch {}
  }, [locale, home, router]);
  return <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">{children}</NextIntlClientProvider>;
}
