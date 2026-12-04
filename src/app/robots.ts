import type {MetadataRoute} from 'next';
import {base, origin} from '@/content/site';

export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return origin ? {rules: {userAgent: '*', allow: '/'}, sitemap: origin + base + '/sitemap.xml'} : {rules: {userAgent: '*', disallow: '/'}};
}
