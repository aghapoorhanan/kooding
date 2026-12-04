import {fa} from './fa';
import {en} from './en';
import {tr} from './tr';
import {ar} from './ar';
import data from './projects.json';

export const locales = ['fa', 'en', 'tr', 'ar'] as const;
export type Locale = typeof locales[number];
export const names: Record<Locale, string> = {fa: 'فارسی', en: 'English', tr: 'Türkçe', ar: 'العربية'};
export const copy = {fa, en, tr, ar};
export const isLocale = (value: string): value is Locale => locales.some(locale => locale === value);
export const direction = (locale: Locale) => locale === 'fa' || locale === 'ar' ? 'rtl' : 'ltr';
export const services = ['website-design', 'web-development', 'e-commerce', 'ui-ux', 'web-applications', 'maintenance'] as const;
const order = ['obsidian-key', 'dentora', 'senso', 'arat-holding'] as const;
export const projects = order.map(id => {
  const project = data.find(item => item.id === id);
  if (!project) throw new Error('Missing project ' + id);
  return {...project, id};
});
export const pages = ['', 'work', 'services', 'about', 'start-a-project', 'contact', 'privacy', ...projects.map(project => 'work/' + project.id)];
export const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const origin = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
export const asset = (file: string) => base + '/' + file;
export function href(locale: Locale, page = '') {
  return '/' + [locale === 'fa' ? '' : locale, page].filter(Boolean).join('/') + (locale === 'fa' && !page ? '' : '/');
}
export const absolute = (locale: Locale, page = '') => origin + base + href(locale, page);
export function getRoute(path: string[] = []) {
  const candidate = path[0] || '';
  const locale = isLocale(candidate) ? candidate : 'fa';
  const page = (isLocale(candidate) ? path.slice(1) : path).join('/');
  return {locale, page, valid: candidate !== 'fa' && pages.includes(page)};
}
export function navLabel(page: string) {
  return ['work', 'services', 'about', 'start-a-project', 'contact', 'privacy'].indexOf(page);
}
export function number(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale, {minimumIntegerDigits: 2, useGrouping: false}).format(value);
}
