import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {absolute, asset, copy, getRoute, locales, navLabel, origin, pages, projects, type Locale} from '@/content/site';
import {SitePage} from '@/components/site-page';

type Params = Promise<{path?: string[]}>;
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap(locale => pages.map(page => ({
    path: [locale === 'fa' ? '' : locale, ...page.split('/')].filter(Boolean),
  })));
}
const ogLocales: Record<Locale, string> = {en: 'en_US', fa: 'fa_IR', tr: 'tr_TR', ar: 'ar'};

export async function generateMetadata({params}: {params: Params}): Promise<Metadata> {
  const {locale, page, valid} = getRoute((await params).path);
  if (!valid) return {};
  const t = copy[locale];
  const projectIndex = projects.findIndex(project => page === 'work/' + project.id);
  const title = (projectIndex >= 0 ? projects[projectIndex].title : page ? t.nav[navLabel(page)] : t.ui[5]) + ' | Kooding';
  const descriptions = [t.work[3], t.services[2], t.about[4], t.inquiry.intro, t.contact[2], t.privacy[1]];
  const description = projectIndex >= 0 ? t.projects[projectIndex][2] : descriptions[navLabel(page)] || t.hero[4];
  const image = (origin || '') + asset('assets/social.jpg');
  return {
    ...(origin ? {metadataBase: new URL(origin), alternates: {
      canonical: absolute(locale, page),
      languages: {...Object.fromEntries(locales.map(lang => [lang, absolute(lang, page)])), 'x-default': absolute('fa', page)},
    }} : {robots: {index: false, follow: false}}),
    title, description,
    openGraph: {title, description, images: [image], type: 'website', siteName: 'Kooding', locale: ogLocales[locale],
      alternateLocale: locales.filter(lang => lang !== locale).map(lang => ogLocales[lang]), ...(origin ? {url: absolute(locale, page)} : {})},
    twitter: {card: 'summary_large_image', title, description, images: [image]},
  };
}

export default async function Page({params}: {params: Params}) {
  const route = getRoute((await params).path);
  if (!route.valid) notFound();
  return <SitePage locale={route.locale} page={route.page}/>;
}
