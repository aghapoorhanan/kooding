import type {Metadata} from 'next';
import {asset} from '@/content/site';
import {MissingPage} from '@/components/missing';
import './font-imports';
import './local-fonts.generated.css';
import './globals.css';
import './sections.css';
import './responsive.css';

export const metadata: Metadata = {title: 'صفحه پیدا نشد | Kooding', robots: {index: false}, icons: {icon: asset('assets/icon.svg')}};

export default function Missing() {
  return <html lang="fa" dir="rtl"><body><MissingPage/></body></html>;
}
