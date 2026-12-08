'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, ArrowRight, X, Check } from 'lucide-react';
import { ScrollReveal } from '@/components/ScrollReveal';
import { registerDownload } from '@/lib/supabase';

type Resource = { id: string; title: string; desc: string; file: string; icon: string };

const RESOURCES: Resource[] = [
  {
    id: 'modelo-you',
    title: 'Modelo YOU',
    desc: 'Describe tu ADN y cómo eres en el entorno personal, y cómo esos rasgos son tus diferenciales en el mundo laboral.',
    file: '/downloads/Modelo-YOU-by-Cata-Ayala.pdf',
    icon: 'bg-brand-mint text-brand-navy',
  },
  {
    id: 'test-proposito',
    title: 'Test: ¿Qué tan conectado estás con tu propósito?',
    desc: 'Un test rápido para entender qué tan alineada está tu vida con lo que realmente quieres.',
    file: '/downloads/Test-Conexion-con-tu-Proposito.pdf',
    icon: 'bg-brand-amber text-brand-navy',
  },
  {
    id: 'checklist-piloto-automatico',
    title: 'Checklist: 7 señales de piloto automático',
    desc: 'Identifica si estás viviendo en automático con este checklist de autodiagnóstico.',
    file: '/downloads/Checklist-7-Senales-Piloto-Automatico.pdf',
    icon: 'bg-brand-coral text-white',
  },
];

const LEAD_KEY = 'cata_resource_lead';
type Lead = { first_name: string; last_name: string; email: string };

function readSavedLead(): Lead | null {
  try {
    const raw = window.localStorage.getItem(LEAD_KEY);
    return raw ? (JSON.parse(raw) as Lead) : null;
  } catch {
    return null;
  }
}
function saveLead(lead: Lead) {
  try {
    window.localStorage.setItem(LEAD_KEY, JSON.stringify(lead));
  } catch {
    /* private mode: nothing to remember */
  }
}

function startDownload(file: string) {
  const a = document.createElement('a');
  a.href = file;
  a.download = '';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const inputClass =
  'w-full rounded-xl border border-brand-navy/15 bg-white px-4 py-3 text-[15px] text-brand-navy placeholder:text-brand-navy/35 outline-none transition focus:border-brand-navy focus:ring-4 focus:ring-brand-mint/30';
const labelClass = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-navy/60';

export const ResourceDownloads: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState<Resource | null>(null);
  const [form, setForm] = useState<Lead>({ first_name: '', last_name: '', email: '' });
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [fieldError, setFieldError] = useState('');
  const firstInput = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);

  const open = (res: Resource) => {
    const saved = readSavedLead();
    if (saved) {
      setForm(saved);
      setConsent(true);
    }
    setStatus('idle');
    setFieldError('');
    setActive(res);
  };
  const close = () => setActive(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => firstInput.current?.focus(), 250);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [active]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    const lead = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim().toLowerCase(),
    };
    if (!lead.first_name || !lead.last_name) return setFieldError('Escribe tu nombre y tu apellido.');
    if (!EMAIL_RE.test(lead.email)) return setFieldError('Revisa tu correo electrónico.');
    if (!consent) return setFieldError('Necesitamos tu autorización para enviarte el recurso.');
    setFieldError('');
    setStatus('sending');
    try {
      await registerDownload({ ...lead, resource: active.id, consent: true, page_url: window.location.href.slice(0, 500) });
      saveLead(lead);
      setStatus('done');
      startDownload(active.file);
    } catch {
      setStatus('error');
    }
  };

  const modal = (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          style={{ background: 'rgba(11, 37, 69, 0.65)' }}
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resource-dialog-title"
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-brand-cream shadow-2xl"
          >
            {/* brand strip */}
            <div className="flex h-1.5" aria-hidden>
              <span className="flex-1 bg-brand-coral" />
              <span className="flex-1 bg-brand-amber" />
              <span className="flex-1 bg-brand-mint" />
              <span className="flex-1 bg-brand-navy" />
            </div>

            <button
              type="button"
              onClick={close}
              aria-label="Cerrar"
              className="absolute right-4 top-5 flex h-9 w-9 items-center justify-center rounded-full text-brand-navy/50 transition-colors hover:bg-brand-navy/5 hover:text-brand-navy"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="p-7 sm:p-9">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-coral">Recurso gratuito</p>
              <h3 id="resource-dialog-title" className="mt-3 pr-8 font-display text-2xl font-medium leading-snug text-brand-navy sm:text-[1.7rem]">
                {active.title}
              </h3>

              {status === 'done' ? (
                <div className="mt-8 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-mint text-brand-navy">
                    <Check className="h-7 w-7" strokeWidth={2.25} />
                  </span>
                  <p className="mt-5 font-display text-2xl text-brand-navy">¡Listo, {form.first_name.trim()}!</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-brand-navy/70">Tu descarga ya comenzó. Que lo disfrutes.</p>
                  <a
                    href={active.file}
                    download
                    className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-coral"
                  >
                    ¿No empezó? Descárgalo aquí <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="mt-6">
                  <p className="text-[15px] leading-relaxed text-brand-navy/70">
                    Déjanos tus datos y la descarga empieza enseguida.
                  </p>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="lead-first" className={labelClass}>Nombre</label>
                      <input
                        ref={firstInput}
                        id="lead-first"
                        autoComplete="given-name"
                        maxLength={80}
                        value={form.first_name}
                        onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                        className={inputClass}
                        placeholder="Tu nombre"
                      />
                    </div>
                    <div>
                      <label htmlFor="lead-last" className={labelClass}>Apellido</label>
                      <input
                        id="lead-last"
                        autoComplete="family-name"
                        maxLength={80}
                        value={form.last_name}
                        onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                        className={inputClass}
                        placeholder="Tu apellido"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label htmlFor="lead-email" className={labelClass}>Correo electrónico</label>
                    <input
                      id="lead-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      maxLength={254}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className={inputClass}
                      placeholder="tucorreo@ejemplo.com"
                    />
                  </div>

                  <label className="mt-5 flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-brand-navy/70">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-brand-coral"
                    />
                    <span>
                      Autorizo a Cata Ayala a tratar mis datos personales para enviarme este recurso y comunicaciones relacionadas,
                      conforme a la Ley 1581 de 2012.
                    </span>
                  </label>

                  {fieldError && <p className="mt-4 text-sm font-medium text-brand-coral">{fieldError}</p>}
                  {status === 'error' && (
                    <p className="mt-4 text-sm font-medium text-brand-coral">
                      No pudimos registrar tus datos. Revisa tu conexión e inténtalo de nuevo.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-coral px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_10px_24px_-12px_rgba(255,94,54,0.7)] transition-colors duration-300 hover:bg-brand-navy disabled:opacity-60"
                  >
                    <Download className="h-4 w-4" />
                    {status === 'sending' ? 'Preparando tu descarga…' : 'Descargar PDF'}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <ScrollReveal yOffset={40} staggerChildren={0.1} itemClassName="h-full" className="mt-16 md:mt-20 grid md:grid-cols-3 gap-5 md:gap-6">
        {RESOURCES.map((res) => (
          <button
            key={res.id}
            type="button"
            onClick={() => open(res)}
            className="group h-full w-full text-left rounded-3xl p-8 md:p-10 bg-white/[0.05] border border-white/10 hover:bg-white/[0.09] hover:border-white/25 transition-colors duration-500 flex flex-col"
          >
            <div className="flex items-center justify-between mb-10">
              <span className={`w-12 h-12 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform ${res.icon}`}>
                <Download className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <span className="text-[10px] font-semibold tracking-[0.28em] uppercase text-white/50">PDF gratuito</span>
            </div>
            <h3 className="font-display font-medium text-2xl leading-snug text-white">{res.title}</h3>
            <p className="mt-4 mb-8 text-[15px] md:text-base text-white/70 leading-relaxed">{res.desc}</p>
            <span className="mt-auto inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-brand-mint">
              Descargar <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </span>
          </button>
        ))}
      </ScrollReveal>
      {mounted ? createPortal(modal, document.body) : null}
    </>
  );
};
