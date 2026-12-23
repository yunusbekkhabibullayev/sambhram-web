'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useActionState, useEffect, useRef, useState, type ReactNode } from 'react'

import { submitApplication, submitMessage, type FormState } from '@/app/(frontend)/actions'

import { CheckIcon } from '../icons'

const initial: FormState = { ok: false }

const Honeypot = () => (
  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
    <label>
      Website
      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
    </label>
  </div>
)

const FieldError = ({ id, msg }: { id: string; msg?: string }) =>
  msg ? (
    <span id={id} role="alert" className="text-[13px] font-semibold text-grad">
      {msg}
    </span>
  ) : null

function Success({
  title,
  text,
  again,
  onAgain,
  className,
}: {
  title: string
  text: string
  again: string
  onAgain: () => void
  className: string
}) {
  return (
    <div role="status" className={`flex flex-col items-start justify-center gap-3.5 ${className}`}>
      <span className="flex size-14 items-center justify-center rounded-full bg-grad text-white">
        <CheckIcon size={24} />
      </span>
      <div className="text-2xl font-extrabold">{title}</div>
      <div className="max-w-[480px] text-[15px] leading-[1.6] text-muted">{text}</div>
      <button type="button" onClick={onAgain} className="btn btn-outline cursor-pointer bg-white">
        {again}
      </button>
    </div>
  )
}

const FormError = ({ state }: { state: FormState }) => {
  const t = useTranslations('errors')
  if (!state.error || state.error === 'invalid') return null
  return (
    <p
      role="alert"
      className="col-span-full m-0 rounded-xl bg-soft px-4 py-3 text-sm font-semibold text-accent"
    >
      <span className="text-grad">
        {state.error === 'rate' ? t('rate') : state.error === 'demo' ? t('demo') : t('generic')}
      </span>
    </p>
  )
}

export type ProgramOption = { id: number; label: string; level: 'bachelor' | 'master' }

export function AdmissionForm({
  programs,
  desktop = false,
}: {
  programs: ProgramOption[]
  /** Kompyuter ko'rinishi: 56px maydonlar, majburiy * belgisi, yo'nalish keng ustunda, tugma to'liq kenglikda */
  desktop?: boolean
}) {
  const [key, setKey] = useState(0)
  return (
    <AdmissionFormInner
      key={key}
      programs={programs}
      desktop={desktop}
      onReset={() => setKey((k) => k + 1)}
    />
  )
}

// Kompyuter ko'rinishidagi maydon va yorliq uslubi
const dInput =
  'h-16 rounded-[10px] border-[#D9DDE3] px-5 text-lg max-tab:h-[52px] max-tab:px-4 max-tab:text-base transition-[border-color,box-shadow] duration-150 ease-out focus:border-accent focus:shadow-[0_0_0_4px_rgba(179,19,43,.12)] placeholder:text-[#9CA3AF]'
const dLabel = 'field gap-2.5 text-lg text-[#374151] max-tab:gap-2 max-tab:text-[15px]'
const Req = () => (
  <span aria-hidden="true" className="text-grad">
    {' '}
    *
  </span>
)

function AdmissionFormInner({
  programs,
  desktop,
  onReset,
}: {
  programs: ProgramOption[]
  desktop: boolean
  onReset: () => void
}) {
  const t = useTranslations()
  const locale = useLocale()
  const [state, action, pending] = useActionState(submitApplication, initial)
  const [level, setLevel] = useState<'bachelor' | 'master'>('bachelor')
  const [program, setProgram] = useState('')
  // Telefonda (desktop formasi) ariza ikki bosqichda: 1 — ism va telefon, 2 — daraja va yo'nalish
  const [step, setStep] = useState<1 | 2>(1)
  const formRef = useRef<HTMLFormElement>(null)
  const fe = state.fieldErrors ?? {}
  // Server ism yoki telefonda xato qaytarsa, birinchi bosqichga qaytamiz
  useEffect(() => {
    if (state.fieldErrors?.fullName || state.fieldErrors?.phone) setStep(1)
  }, [state])
  const s1 = desktop && step === 2 ? 'max-tab:hidden' : ''
  const s2 = desktop && step === 1 ? 'max-tab:hidden' : ''
  const next = () => {
    const f = formRef.current
    if (!f) return
    for (const n of ['fullName', 'phone']) {
      const el = f.elements.namedItem(n) as HTMLInputElement | null
      if (el && !el.reportValidity()) return
    }
    setStep(2)
  }
  const err = (k: string) => (fe[k] ? t(`errors.${fe[k]}`) : undefined)
  const v = state.values ?? {}
  // Kompyuter va planshet formalari sahifada birga turadi — id'lar takrorlanmasin
  const idp = desktop ? 'd-' : ''

  if (state.ok) {
    return (
      <Success
        className={
          desktop ? 'min-h-[400px]' : 'min-h-[280px] flex-[2_1_400px] rounded-[10px] card p-8'
        }
        title={t('admission.successTitle')}
        text={t('admission.successText')}
        again={t('admission.again')}
        onAgain={onReset}
      />
    )
  }

  const options = programs.filter((p) => p.level === level)

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      className={
        desktop
          ? 'relative grid grid-cols-1 gap-x-5 gap-y-6 tab:grid-cols-2 tab:gap-y-7'
          : 'relative grid flex-[2_1_400px] grid-cols-1 gap-x-5 gap-y-6 tab:grid-cols-2'
      }
    >
      <Honeypot />
      <input type="hidden" name="locale" value={locale} />
      {/* Ariza yuborilishi rozilik sifatida qabul qilinadi (tugma yonidagi izoh) */}
      <input type="hidden" name="consent" value="on" />
      {desktop && (
        // Telefon: bosqich nomi, "1 / 2" va progress chizig'i; 2-bosqichda "Orqaga"
        <div className="flex flex-col gap-2 tab:hidden">
          <div className="flex items-center justify-between gap-3 text-[13px] font-bold">
            <span className="text-ink">
              {t('admission.formStep', {
                n: step,
                title: t(step === 1 ? 'admission.formStep1' : 'admission.formStep2'),
              })}
            </span>
            {step === 2 ? (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex min-h-11 cursor-pointer items-center gap-1.5 text-accent"
              >
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 12H5M11 6l-6 6 6 6" />
                </svg>
                {t('admission.formBack')} · 2 / 2
              </button>
            ) : (
              <span className="text-muted">1 / 2</span>
            )}
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-[#EEF0F3]">
            <div
              className={`h-full rounded-full bg-grad transition-[width] duration-300 ease-out motion-reduce:transition-none ${step === 1 ? 'w-1/2' : 'w-full'}`}
            />
          </div>
        </div>
      )}
      <label className={desktop ? `${dLabel} ${s1}` : 'field'}>
        <span>
          {t('admission.fullName')}
          {desktop && <Req />}
        </span>
        <input
          className={desktop ? `input ${dInput}` : 'input'}
          name="fullName"
          defaultValue={v.fullName}
          autoComplete="name"
          required
          placeholder={t('admission.fullNamePh')}
          aria-invalid={!!fe.fullName}
          aria-describedby={`${idp}e-fullName`}
        />
        <FieldError id={`${idp}e-fullName`} msg={err('fullName')} />
      </label>
      <label className={desktop ? `${dLabel} ${s1}` : 'field'}>
        <span>
          {t('admission.phone')}
          {desktop && <Req />}
        </span>
        <input
          className={desktop ? `input ${dInput}` : 'input'}
          name="phone"
          // +998 oldindan yozilgan: foydalanuvchi faqat raqamni teradi
          defaultValue={v.phone || '+998 '}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          placeholder="+998 90 123-45-67"
          aria-invalid={!!fe.phone}
          aria-describedby={`${idp}e-phone`}
        />
        <FieldError id={`${idp}e-phone`} msg={err('phone')} />
      </label>
      {desktop ? (
        // Daraja: ikkita katta tugma (radio) — bitta bosish bilan tanlanadi
        <fieldset className={`col-span-full m-0 flex flex-col gap-2.5 border-0 p-0 ${s2}`}>
          <legend className="mb-2.5 p-0 text-lg font-semibold text-[#374151] max-tab:mb-2 max-tab:text-[15px]">
            {t('admission.level')}
            <Req />
          </legend>
          <div className="grid h-16 grid-cols-2 gap-1.5 rounded-[10px] bg-soft p-1.5 max-tab:h-[52px] max-tab:p-1">
            {(['bachelor', 'master'] as const).map((l) => (
              <label
                key={l}
                className="group flex cursor-pointer items-center justify-center rounded-[10px] text-lg font-semibold text-[#4B5563] max-tab:text-[15px] transition-[background-color,color,box-shadow] duration-150 ease-out hover:text-ink has-[:checked]:bg-white has-[:checked]:font-bold has-[:checked]:shadow-[0_1px_3px_rgba(16,24,40,.12)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent"
              >
                <input
                  type="radio"
                  name="level"
                  value={l}
                  checked={level === l}
                  onChange={() => setLevel(l)}
                  className="sr-only"
                />
                <span className="group-has-[:checked]:text-grad">
                  {t(l === 'bachelor' ? 'common.bachelor' : 'common.master')}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <label className="field">
          <span>{t('admission.level')}</span>
          <select
            className="input select"
            name="level"
            value={level}
            onChange={(e) => setLevel(e.target.value as 'bachelor' | 'master')}
          >
            <option value="bachelor">{t('common.bachelor')}</option>
            <option value="master">{t('common.master')}</option>
          </select>
        </label>
      )}
      <label className={desktop ? `${dLabel} col-span-full ${s2}` : 'field'}>
        <span>
          {t('admission.program')}
          {desktop && <Req />}
        </span>
        <select
          key={level}
          className={desktop ? `input select ${dInput} truncate pr-12` : 'input select'}
          name="program"
          value={
            program && options.some((o) => String(o.id) === program)
              ? program
              : String(options[0]?.id ?? '')
          }
          onChange={(e) => setProgram(e.target.value)}
          required
          aria-invalid={!!fe.program}
          aria-describedby={`${idp}e-program`}
        >
          {options.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <FieldError id={`${idp}e-program`} msg={err('program')} />
      </label>
      <FormError state={state} />
      {desktop && step === 1 && (
        // Telefon, 1-bosqich: ism va telefon to'g'ri bo'lsa keyingi bosqichga o'tadi
        <button
          type="button"
          onClick={next}
          className="press flex h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] bg-grad text-[15px] font-bold text-white tab:hidden"
        >
          {t('admission.formNext')}
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      )}
      {desktop ? (
        <div className={`col-span-full mt-1 flex flex-col gap-3.5 ${s2}`}>
          <button
            type="submit"
            disabled={pending}
            className="flex h-16 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] bg-grad text-lg font-bold max-tab:h-[52px] max-tab:text-[15px] text-white transition-colors duration-150 ease-out hover:bg-grad-dark disabled:opacity-60"
          >
            {pending ? t('admission.sending') : t('admission.submit')}
            {!pending && (
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            )}
          </button>
          <p className="m-0 text-center text-[15px] leading-normal text-[#6B7280]">
            {t('admission.consentNote')}
          </p>
        </div>
      ) : (
        <div className="col-span-full mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="submit"
            disabled={pending}
            className="btn btn-accent cursor-pointer disabled:opacity-60 max-tab:w-full"
          >
            {pending ? t('admission.sending') : t('admission.submit')}
          </button>
          <p className="m-0 max-w-[380px] flex-1 basis-[220px] text-[15px] leading-[1.5] text-muted">
            {t('admission.consentNote')}
          </p>
        </div>
      )}
    </form>
  )
}

export type Department = {
  value: 'admission' | 'rector' | 'registrar' | 'accounting'
  label: string
}

export function ContactForm({ departments }: { departments: Department[] }) {
  const [key, setKey] = useState(0)
  return (
    <ContactFormInner key={key} departments={departments} onReset={() => setKey((k) => k + 1)} />
  )
}

function ContactFormInner({
  departments,
  onReset,
}: {
  departments: Department[]
  onReset: () => void
}) {
  const t = useTranslations()
  const locale = useLocale()
  const [state, action, pending] = useActionState(submitMessage, initial)
  const fe = state.fieldErrors ?? {}
  const err = (k: string) => (fe[k] ? t(`errors.${fe[k]}`) : undefined)
  const v = state.values ?? {}
  const [dept, setDept] = useState<string>(departments[0]?.value ?? 'admission')
  const box = 'flex-[1_1_320px] rounded-[10px] border-[1.5px] border-line px-5 py-7 tab:p-10'

  if (state.ok) {
    return (
      <Success
        className={`min-h-[480px] ${box}`}
        title={t('contact.successTitle')}
        text={t('contact.successText')}
        again={t('contact.again')}
        onAgain={onReset}
      />
    )
  }

  const field = (name: string, label: string, children: ReactNode) => (
    <label className="field">
      {label}
      {children}
      <FieldError id={`e-${name}`} msg={err(name)} />
    </label>
  )

  return (
    <form action={action} noValidate className={`relative flex flex-col gap-4 ${box}`}>
      <h2 className="m-0 mb-1 text-[26px] font-bold tab:text-[28px]">{t('contact.formTitle')}</h2>
      <Honeypot />
      <input type="hidden" name="locale" value={locale} />
      {field(
        'name',
        t('contact.name'),
        <input
          className="input"
          name="name"
          defaultValue={v.name}
          autoComplete="name"
          required
          aria-invalid={!!fe.name}
          aria-describedby="e-name"
        />,
      )}
      {field(
        'contact',
        t('contact.contact'),
        <input
          className="input"
          name="contact"
          defaultValue={v.contact}
          autoComplete="tel"
          required
          aria-invalid={!!fe.contact}
          aria-describedby="e-contact"
        />,
      )}
      {field(
        'department',
        t('contact.to'),
        <select
          className="input"
          name="department"
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          required
        >
          {departments.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>,
      )}
      {field(
        'body',
        t('contact.message'),
        <textarea
          className="input h-auto resize-y px-4 py-3.5"
          name="body"
          defaultValue={v.body}
          rows={4}
          required
          aria-invalid={!!fe.body}
          aria-describedby="e-body"
        />,
      )}
      <FormError state={state} />
      <button
        type="submit"
        disabled={pending}
        className="btn btn-accent cursor-pointer disabled:opacity-60"
      >
        {pending ? t('admission.sending') : t('contact.submit')}
      </button>
    </form>
  )
}
