import type {MetadataRoute} from 'next';
import {absolute, locales, origin, pages} from '@/content/site';

export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  if (!origin) return [];
  return locales.flatMap(locale => pages.map(page => ({
    url: absolute(locale, page),
    alternates: {languages: {...Object.fromEntries(locales.map(lang => [lang, absolute(lang, page)])), 'x-default': absolute('fa', page)}},
  })));
}
