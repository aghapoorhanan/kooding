'use client';

import {useId, useMemo, useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import {ArrowUpRight} from 'lucide-react';
import Link from 'next/link';
import type {Copy} from '@/content/en';
import {href, services, type Locale} from '@/content/site';

const budgets = [0, 1000, 2500, 5000, 10000];
const keys = ['name', 'email', 'brand', 'type', 'description', 'budget', 'timeframe', 'website'] as const;
const initial = {name: '', email: '', brand: '', type: '', description: '', budget: '', timeframe: '', website: '', companyFax: ''};
const endpoint = process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT || '';

function schema(text: Copy['inquiry']) {
  const required = () => z.string().trim().min(1, text.required).max(160, text.max);
  return z.object({
    name: required(), brand: required(),
    email: z.string().trim().min(1, text.required).max(254, text.max).pipe(z.email(text.email)),
    type: z.string().refine(value => [...services, 'other'].some(item => item === value), text.required),
    description: z.string().trim().min(1, text.required).pipe(z.string().min(10, text.length).max(4000, text.length)),
    budget: z.string().refine(value => value === '' || budgets.some(amount => String(amount) === value), text.max),
    timeframe: z.string().regex(/^[0-3]?$/, text.max),
    website: z.string().trim().max(2048, text.max).refine(value => {
      if (!value) return true;
      if (!/^https?:\/\//i.test(value)) return false;
      return URL.canParse(value);
    }, text.url),
    companyFax: z.string().max(200, text.max),
  });
}

export function Inquiry({locale, text, serviceNames}: {locale: Locale; text: Copy['inquiry']; serviceNames: string[]}) {
  const id = useId();
  const validator = useMemo(() => schema(text), [text]);
  const {register, formState: {errors, isSubmitting}, handleSubmit, reset} = useForm<z.input<typeof validator>>({
    resolver: zodResolver(validator), mode: 'onBlur', reValidateMode: 'onChange', defaultValues: initial,
  });
  const [status, setStatus] = useState<'idle' | 'unavailable' | 'sent' | 'failed'>('idle');
  const currency = new Intl.NumberFormat(locale, {style: 'currency', currency: 'USD', maximumFractionDigits: 0});
  async function submit(data: z.output<typeof validator>) {
    if (!endpoint) {
      setStatus('unavailable');
      return;
    }
    setStatus('idle');
    try {
      if (data.companyFax) throw new Error('Rejected');
      const response = await fetch(endpoint, {method: 'POST', credentials: 'omit',
        headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify({...data, locale}), signal: AbortSignal.timeout(12000)});
      if (!response.ok || (await response.json()).accepted !== true) throw new Error('Unconfirmed');
      reset();
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  }
  return <form className="inquiry-form" onSubmit={handleSubmit(submit)} noValidate aria-busy={isSubmitting}>
    {!endpoint && <p className="form-notice" id={id + '-notice'}>{text.unavailable}</p>}
    <div className="form-grid">
      {keys.map((key, index) => {
        const inputId = id + '-' + key;
        const problem = errors[key]?.message;
        const props = {id: inputId, 'aria-invalid': Boolean(problem), 'aria-describedby': problem ? inputId + '-error' : undefined,
          required: index < 5, ...register(key)};
        const options = key === 'type' ? [...services.map((service, i) => [service, serviceNames[i]]), ['other', text.other]]
          : key === 'budget' ? budgets.map((amount, i) => [String(amount), currency.format(amount) + (i === budgets.length - 1 ? '+' : ' – ' + currency.format(budgets[i + 1]))])
          : text.timeframe.map((label, i) => [String(i), label]);
        return <div key={key} className={'field field-' + key}>
          <label htmlFor={inputId}>{text.fields[index]}{index >= 5 && <small>{text.optional}</small>}</label>
          {key === 'description' ? <textarea {...props} rows={5} maxLength={4000}/>
            : key === 'type' || key === 'budget' || key === 'timeframe' ? <select {...props}><option value="">{text.select}</option>{options.map(([value, name]) =>
              <option key={String(value)} value={String(value)}>{name}</option>)}</select>
            : <input {...props} type={key === 'email' ? 'email' : key === 'website' ? 'url' : 'text'}
                dir={key === 'email' || key === 'website' ? 'ltr' : undefined}
                autoComplete={key === 'brand' ? 'organization' : key === 'website' ? 'url' : key}/>}
          {problem && <p id={inputId + '-error'} className="field-error" role="alert">{problem}</p>}
        </div>;
      })}
    </div>
    <div hidden><input {...register('companyFax')} tabIndex={-1} autoComplete="off" aria-label="Fax"/></div>
    <div className="form-actions">
      <Link href={href(locale, 'privacy')}>{text.privacy}</Link>
      <button className="button button-primary" type="submit" disabled={isSubmitting} aria-describedby={endpoint ? undefined : id + '-notice'}>
        {isSubmitting ? text.sending : text.send} <ArrowUpRight size={17}/>
      </button>
    </div>
    <p className="form-status" role="status">{status === 'sent' ? text.sent : status === 'failed' ? text.failed : status === 'unavailable' ? text.unavailable : ''}</p>
  </form>;
}
