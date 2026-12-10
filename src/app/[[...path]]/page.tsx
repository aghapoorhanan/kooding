import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {absolute, asset, copy, getRoute, locales, navLabel, origin, pages, projects, type Locale} from '@/content/site';
import {SitePage} from '@/components/site-page';
import {articles, journalDate} from '@/content/journal-articles';
import {journalAlternate, journalIndex, journalLabels, journalPages} from '@/content/journal-routes';

type Params = Promise<{path?: string[]}>;
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap(locale => [...pages, ...journalPages(locale)].map(page => ({
    path: [locale === 'fa' ? '' : locale, ...page.split('/')].filter(Boolean),
  })));
}
const ogLocales: Record<Locale, string> = {en: 'en_US', fa: 'fa_IR', tr: 'tr_TR', ar: 'ar'};
const searchMetadata: Record<Locale, Record<string, {title: string; description: string}>> = {
  fa: {
    '': {title: 'طراحی سایت و توسعهٔ فروشگاه اینترنتی', description: 'استودیو کودینگ برای کسب‌وکارها سایت اختصاصی، فروشگاه اینترنتی و اپلیکیشن وب طراحی و توسعه می‌دهد. خدمات و نمونه‌کارهای استودیو را ببینید.'},
    services: {title: 'خدمات طراحی سایت، فروشگاه و اپلیکیشن وب', description: 'خدمات کودینگ شامل طراحی رابط و تجربهٔ کاربری، توسعهٔ سایت و فروشگاه اینترنتی، ساخت اپلیکیشن وب اختصاصی و پشتیبانی پس از راه‌اندازی است.'},
    work: {title: 'نمونه‌کارهای طراحی سایت و محصول دیجیتال', description: 'نمونه‌کارهای کودینگ را در حوزهٔ سلامت، رستوران، خودرو و محصولات دیجیتال ببینید و با هدف طراحی و امکانات هر پروژه آشنا شوید.'},
    journal: {title: 'ژورنال طراحی سایت و رشد کسب‌وکار', description: 'راهنماهای کودینگ دربارهٔ انتخاب روش طراحی سایت، ساخت فروشگاه اینترنتی، بهبود سرعت و تجربهٔ کاربری و برنامه‌ریزی برای توسعهٔ سایت را بخوانید.'},
  },
  en: {
    '': {title: 'Custom Web Design & E-commerce Development', description: 'Kooding is an independent digital studio that designs and builds custom websites, online stores and web apps. Explore our services and project portfolio.'},
    services: {title: 'Web Design, E-commerce & Web App Services', description: 'Explore Kooding’s services for website design and development, e-commerce, UX and UI design, custom web apps and post-launch website support.'},
    work: {title: 'Web Design & Digital Product Portfolio', description: 'Explore Kooding’s web design and digital product projects in healthcare, hospitality, automotive and consumer products, with goals and features for each project.'},
    journal: {title: 'Web Design & Business Growth Journal', description: 'Read practical guides from Kooding on choosing a website platform, planning an online store, improving page speed and designing a better user experience.'},
  },
  tr: {
    '': {title: 'Web Tasarımı ve E-ticaret Geliştirme', description: 'Kooding, işletmeler için özel web siteleri, e-ticaret mağazaları ve web uygulamaları tasarlayan bir dijital stüdyodur. Hizmetleri ve projeleri inceleyin.'},
    services: {title: 'Web Tasarımı ve E-ticaret Hizmetleri', description: 'Kooding’in web tasarımı ve geliştirme, e-ticaret, kullanıcı deneyimi tasarımı, özel web uygulamaları ve yayın sonrası destek hizmetlerini inceleyin.'},
    work: {title: 'Web Tasarımı ve Dijital Ürün Portföyü', description: 'Kooding’in sağlık, yeme içme, otomotiv ve dijital ürün alanlarındaki web projelerini inceleyin. Her projenin hedeflerini ve özelliklerini keşfedin.'},
    journal: {title: 'Web Tasarımı ve İşletme Büyüme Rehberleri', description: 'Kooding’in web sitesi platformu seçimi, e-ticaret planlama, sayfa hızı ve kullanıcı deneyimi üzerine hazırladığı uygulamalı rehberleri okuyun.'},
  },
  ar: {
    '': {title: 'تصميم المواقع وتطوير المتاجر الإلكترونية', description: 'استوديو كودينغ يصمّم ويطوّر مواقع مخصصة ومتاجر إلكترونية وتطبيقات ويب للأعمال. تعرّف إلى خدمات الاستوديو وتصفّح نماذج المشاريع.'},
    services: {title: 'خدمات تصميم المواقع والمتاجر وتطبيقات الويب', description: 'تعرّف إلى خدمات كودينغ في تصميم المواقع وتطويرها، وبناء المتاجر الإلكترونية وتطبيقات الويب، وتصميم تجربة المستخدم والدعم بعد الإطلاق.'},
    work: {title: 'أعمال تصميم المواقع والمنتجات الرقمية', description: 'تصفّح نماذج أعمال كودينغ في تصميم المواقع والمنتجات الرقمية لقطاعات الصحة والضيافة والسيارات، وتعرّف إلى أهداف كل مشروع وميزاته.'},
    journal: {title: 'مجلة تصميم المواقع ونمو الأعمال', description: 'اقرأ أدلة كودينغ العملية حول اختيار منصة الموقع، والتخطيط للمتجر الإلكتروني، وتحسين سرعة الصفحات وتجربة المستخدم على الويب.'},
  },
};

export async function generateMetadata({params}: {params: Params}): Promise<Metadata> {
  const {locale, page, valid} = getRoute((await params).path);
  if (!valid) return {};
  const t = copy[locale];
  const projectIndex = projects.findIndex(project => page === 'work/' + project.id);
  const journal = page === 'journal' || page.startsWith('journal/');
  const article = journal ? articles(locale)[journalIndex(locale, page)] : undefined;
  const search = searchMetadata[locale][page];
  const label = article?.title ?? search?.title ?? (journal ? journalLabels[locale].title : projectIndex >= 0 ? projects[projectIndex].title : page ? t.nav[navLabel(page)] : t.ui[5]);
  const title = label + ' | Kooding';
  const descriptions = [t.work[3], t.services[2], t.about[4], t.inquiry.intro, t.contact[2], t.privacy[1]];
  const description = article?.intro ?? search?.description ?? (journal ? journalLabels[locale].intro : projectIndex >= 0 ? t.projects[projectIndex][2] : descriptions[navLabel(page)] || t.hero[4]);
  const image = origin + asset(article ? 'journal/'+article.cover+'-1440.webp' : 'assets/social.jpg');
  const alternate = (lang: Locale) => absolute(lang, journalAlternate(locale, lang, page));
  return {
    ...(origin ? {metadataBase: new URL(origin), alternates: {
      canonical: absolute(locale, page),
      languages: {...Object.fromEntries(locales.map(lang => [lang, alternate(lang)])), 'x-default': alternate('fa')},
      ...(journal ? {types: {'application/rss+xml': origin + asset('feeds/'+locale+'/feed.xml')}} : {}),
    }} : {robots: {index: false, follow: false}}),
    title, description,
    openGraph: {title, description, images: [image], ...(article ? {type: 'article', publishedTime: journalDate, tags: [article.tag]} : {type: 'website'}), siteName: 'Kooding', locale: ogLocales[locale],
      alternateLocale: locales.filter(lang => lang !== locale).map(lang => ogLocales[lang]), ...(origin ? {url: absolute(locale, page)} : {})},
    twitter: {card: 'summary_large_image', title, description, images: [image]},
  };
}

export default async function Page({params}: {params: Params}) {
  const route = getRoute((await params).path);
  if (!route.valid) notFound();
  return <SitePage locale={route.locale} page={route.page}/>;
}
