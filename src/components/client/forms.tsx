'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useActionState, useState, type ReactNode } from 'react'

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
    <span id={id} role="alert" className="text-[13px] font-semibold text-accent">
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
      <span className="flex size-14 items-center justify-center rounded-full bg-accent text-white">
        <CheckIcon size={24} />
      </span>
      <div className="text-2xl font-extrabold">{title}</div>
      <div className="max-w-[480px] text-[15px] leading-[1.6] text-muted">{text}</div>
      <button
        type="button"
        onClick={onAgain}
        className="btn btn-outline btn-md cursor-pointer bg-white"
      >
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
      {state.error === 'rate' ? t('rate') : t('generic')}
    </p>
  )
}

export type ProgramOption = { id: number; label: string; level: 'bachelor' | 'master' }

export function AdmissionForm({ programs }: { programs: ProgramOption[] }) {
  const [key, setKey] = useState(0)
  return <AdmissionFormInner key={key} programs={programs} onReset={() => setKey((k) => k + 1)} />
}

function AdmissionFormInner({
  programs,
  onReset,
}: {
  programs: ProgramOption[]
  onReset: () => void
}) {
  const t = useTranslations()
  const locale = useLocale()
  const [state, action, pending] = useActionState(submitApplication, initial)
  const [level, setLevel] = useState<'bachelor' | 'master'>('bachelor')
  const [program, setProgram] = useState('')
  const fe = state.fieldErrors ?? {}
  const err = (k: string) => (fe[k] ? t(`errors.${fe[k]}`) : undefined)
  const v = state.values ?? {}

  if (state.ok) {
    return (
      <Success
        className="min-h-[280px] flex-[2_1_400px] rounded-[20px] bg-soft p-8"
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
      action={action}
      noValidate
      className="relative grid flex-[2_1_400px] grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-4"
    >
      <Honeypot />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="level" value={level} />
      <label className="field">
        {t('admission.fullName')}
        <input
          className="input"
          name="fullName"
          defaultValue={v.fullName}
          autoComplete="name"
          required
          placeholder={t('admission.fullNamePh')}
          aria-invalid={!!fe.fullName}
          aria-describedby="e-fullName"
        />
        <FieldError id="e-fullName" msg={err('fullName')} />
      </label>
      <label className="field">
        {t('admission.phone')}
        <input
          className="input"
          name="phone"
          defaultValue={v.phone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          placeholder="+998"
          aria-invalid={!!fe.phone}
          aria-describedby="e-phone"
        />
        <FieldError id="e-phone" msg={err('phone')} />
      </label>
      <div className="field">
        <span id="lvl-l">{t('admission.level')}</span>
        <div role="group" aria-labelledby="lvl-l" className="flex gap-2">
          {(['bachelor', 'master'] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={l === level}
              onClick={() => setLevel(l)}
              className={`h-[52px] flex-1 cursor-pointer rounded-[14px] border-[1.5px] text-sm font-semibold ${l === level ? 'border-accent bg-accent text-white' : 'border-line bg-white text-ink'}`}
            >
              {l === 'bachelor' ? t('common.bachelor') : t('common.master')}
            </button>
          ))}
        </div>
      </div>
      <label className="field">
        {t('admission.program')}
        <select
          key={level}
          className="input"
          name="program"
          value={
            program && options.some((o) => String(o.id) === program)
              ? program
              : String(options[0]?.id ?? '')
          }
          onChange={(e) => setProgram(e.target.value)}
          required
          aria-invalid={!!fe.program}
          aria-describedby="e-program"
        >
          {options.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <FieldError id="e-program" msg={err('program')} />
      </label>
      <label className="col-span-full flex min-h-11 cursor-pointer items-center gap-2.5 text-[13px] font-medium">
        <input
          type="checkbox"
          name="consent"
          defaultChecked={v.consent === 'on'}
          required
          className="size-5 flex-none accent-accent"
          aria-invalid={!!fe.consent}
          aria-describedby="e-consent"
        />
        {t('admission.consent')}
      </label>
      <FieldError id="e-consent" msg={err('consent')} />
      <FormError state={state} />
      <button
        type="submit"
        disabled={pending}
        className="btn btn-accent col-span-full h-14 cursor-pointer text-base disabled:opacity-60"
      >
        {pending ? t('admission.sending') : t('admission.submit')}
      </button>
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
  const box = 'flex-[1_1_320px] rounded-[28px] border-[1.5px] border-line px-5 py-7 tab:p-10'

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
        className="btn btn-accent h-14 cursor-pointer text-base disabled:opacity-60"
      >
        {pending ? t('admission.sending') : t('contact.submit')}
      </button>
    </form>
  )
}
