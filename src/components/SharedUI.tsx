import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MinusCircle,
  XCircle,
} from 'lucide-react';
import type { StatutConformite } from '../types/cipres';
import { fmt } from '../utils/cipresMath';

export function StatusTag({
  statut,
  labelOverride,
}: {
  statut: StatutConformite;
  labelOverride?: string;
}) {
  const map: Record<
    StatutConformite,
    { label: string; cls: string; Icon: React.ElementType }
  > = {
    conforme: {
      label: 'Conforme',
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      Icon: CheckCircle2,
    },
    partiel: {
      label: 'Partiellement conforme',
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
      Icon: AlertTriangle,
    },
    non: {
      label: 'Non conforme',
      cls: 'bg-red-50 text-red-800 border-red-200',
      Icon: XCircle,
    },
    none: {
      label: 'Non évalué',
      cls: 'bg-slate-100 text-slate-600 border-slate-200',
      Icon: MinusCircle,
    },
  };

  const cfg = map[statut] || map.none;
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap shrink-0 ${cfg.cls}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{labelOverride ?? cfg.label}</span>
    </span>
  );
}

export function ToneBadge({
  tone,
  children,
}: {
  tone: 'green' | 'amber' | 'red' | 'slate';
  children: React.ReactNode;
}) {
  const tones = {
    green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-red-800 border-red-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap shrink-0 ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  note,
  valueClass = 'text-[#0b2545]',
}: {
  label: string;
  value: string;
  note: string;
  valueClass?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div
        className={`mt-1.5 font-display text-2xl font-bold leading-tight tabular-nums ${valueClass}`}
      >
        {value}
      </div>
      <div className="mt-1 text-xs text-slate-500">{note}</div>
    </div>
  );
}

export function GaugeRing({
  valeur,
  statut,
}: {
  valeur: number | null;
  statut: StatutConformite;
}) {
  const r = 30;
  const c = 2 * Math.PI * r;
  const p =
    valeur === null || !Number.isFinite(valeur)
      ? 0
      : Math.max(0, Math.min(100, valeur));
  const off = c - (p / 100) * c;
  const colors: Record<StatutConformite, string> = {
    conforme: '#16a34a',
    partiel: '#d97706',
    non: '#dc2626',
    none: '#94a3b8',
  };
  const col = colors[statut] || colors.none;
  const txt =
    valeur === null || !Number.isFinite(valeur) ? '—' : `${fmt(valeur, 1)}%`;

  return (
    <div className="relative h-[74px] w-[74px] shrink-0">
      <svg
        width="74"
        height="74"
        viewBox="0 0 74 74"
        className="-rotate-90 block"
      >
        <circle
          cx="37"
          cy="37"
          r={r}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="6.5"
        />
        <circle
          cx="37"
          cy="37"
          r={r}
          fill="none"
          stroke={col}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray={c.toFixed(1)}
          strokeDashoffset={off.toFixed(1)}
        />
      </svg>
      <div
        className={`absolute inset-0 grid place-items-center font-display font-bold text-[#0b2545] tabular-nums ${
          txt.length > 6 ? 'text-[11.5px]' : 'text-[14px]'
        }`}
      >
        {txt}
      </div>
    </div>
  );
}

export function ProgressBar({
  value,
  tone,
}: {
  value: number;
  tone: 'ok' | 'warn' | 'bad';
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const color =
    tone === 'ok'
      ? 'bg-emerald-600'
      : tone === 'warn'
        ? 'bg-amber-600'
        : 'bg-red-600';
  return (
    <div className="h-2 w-full min-w-[60px] overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full ${color}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <h3
          id="confirm-modal-title"
          className="font-display text-base font-bold text-[#0b2545]"
        >
          {title}
        </h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap shrink-0"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
