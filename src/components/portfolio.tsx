'use client';

import {useState, type PointerEvent} from 'react';
import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import {asset, href, type Locale} from '@/content/site';

type ProjectCard = {id: string; title: string; cover: string; category: string; description: string; alt: string; kind: string};

export function Portfolio({locale, cards, filters, label}: {locale: Locale; cards: ProjectCard[]; filters: string[]; label: string}) {
  const [filter, setFilter] = useState(0);
  const [cursor, setCursor] = useState<number | null>(null);
  function track(event: PointerEvent<HTMLAnchorElement>, index: number) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--cursor-x', event.clientX - bounds.left + 'px');
    event.currentTarget.style.setProperty('--cursor-y', event.clientY - bounds.top + 'px');
    if (cursor !== index) setCursor(index);
  }
  return <>
    <div className="filters" role="group" aria-label={filters[0]}>
      {filters.map((name, index) => <button key={name} type="button" aria-pressed={filter === index}
        onClick={() => {setFilter(index); setCursor(null);}} aria-controls="project-grid">{name}</button>)}
    </div>
    <div id="project-grid" className={'portfolio-grid' + (filter ? ' filtered' : '')} key={filter}>
      {cards.map((card, index) => (filter === 0 || filter === index + 1) && <article className={'project-card card-' + index} key={card.id}>
        <Link prefetch={false} href={href(locale, 'work/' + card.id)} className="project-link" onPointerMove={event => track(event, index)}
          onPointerLeave={() => setCursor(null)}>
          <div className="project-media" data-clip>
            <div className={"project-crop" + (card.id === 'senso' ? " project-crop-full" : "")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- The static export uses pre-encoded responsive image variants. */}
              <img src={asset(card.cover)} alt={card.alt} width={1448} height={1086} loading="lazy" decoding="async"
                srcSet={[480, 760, 1040].map(width => asset(card.cover.replace('.webp', '-' + width + '.webp')) + ' ' + width + 'w').join(', ') + ', ' + asset(card.cover) + ' 1448w'}
                sizes={filter ? '(max-width: 760px) 100vw, 55vw' : index % 3 === 0 ? '(max-width: 760px) 100vw, 55vw' : '(max-width: 760px) 54vw, 24vw'}/>
            </div>
          </div>
          <div className="project-info">
            <p className="project-category">{card.category}</p>
            <h3 lang="en" dir="ltr">{card.title}</h3>
            <p className="project-description">{card.description}</p>
            <span className="project-arrow"><ArrowUpRight size={17}/></span>
          </div>
          {cursor === index && <span className="project-cursor" aria-hidden="true">{label} <ArrowUpRight size={15}/></span>}
        </Link>
      </article>)}
    </div>
  </>;
}
