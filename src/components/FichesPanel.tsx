import React, { useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import {
  ACTIONS_PROPOSEES,
  DOMAINES,
  getIndicateur,
} from '../data/referentiel';
import type {
  AppState,
  DomaineKey,
  IndicateurCode,
  PanelKey,
} from '../types/cipres';
import {
  evaluer,
  ficheValeur,
  fmt,
  normeLabel,
  num,
  pct,
} from '../utils/cipresMath';
import { StatusTag } from './SharedUI';

const EDITABLE_CODES: IndicateurCode[] = [
  'NP04',
  'NP05',
  'NP07',
  'NP08',
  'NP09',
];

function getLabels(code: IndicateurCode): { num: string; den: string } {
  switch (code) {
    case 'NP04':
      return {
        num: 'Créances douteuses et contentieuses (FCFA)',
        den: 'Total des créances cotisants (FCFA)',
      };
    case 'NP05':
      return {
        num: 'Cotisations admises en non-valeur (FCFA)',
        den: 'Créances douteuses et contentieuses (FCFA)',
      };
    case 'NP07':
      return {
        num: "Nombre d'employeurs contrôlés",
        den: 'Employeurs actifs en début de période',
      };
    case 'NP08':
      return {
        num: 'Créances contentieuses en recouvrement forcé (FCFA)',
        den: 'Créances en difficulté (FCFA)',
      };
    case 'NP09':
      return {
        num: 'Encaissements par recouvrement forcé (FCFA)',
        den: 'Créances contentieuses en début de période (FCFA)',
      };
    default:
      return { num: 'Numérateur', den: 'Dénominateur' };
  }
}

export function FichesPanel({
  state,
  selectedCode,
  onSelectCode,
  onSaveFiche,
  onClearFiche,
  onNewAction,
}: {
  state: AppState;
  selectedCode: IndicateurCode;
  onSelectCode: (code: IndicateurCode) => void;
  onSaveFiche: (code: IndicateurCode, n: number, d: number) => void;
  onClearFiche: (code: IndicateurCode) => void;
  onNewAction: (code: IndicateurCode, panel: PanelKey) => void;
}) {
  const ind = getIndicateur(selectedCode);
  const current = state.fiches[selectedCode];
  const [numVal, setNumVal] = useState(
    current?.num !== undefined ? fmt(current.num, 0) : '',
  );
  const [denVal, setDenVal] = useState(
    current?.den !== undefined ? fmt(current.den, 0) : '',
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const f = state.fiches[selectedCode];
    setNumVal(f?.num !== undefined ? fmt(f.num, 0) : '');
    setDenVal(f?.den !== undefined ? fmt(f.den, 0) : '');
    setErrorMsg(null);
  }, [selectedCode, state.fiches]);

  if (!ind) return null;

  const val = ficheValeur(state, selectedCode);
  const st = evaluer(selectedCode, val);
  const editable = EDITABLE_CODES.includes(selectedCode);
  const labels = getLabels(selectedCode);

  const sourceDesc =
    selectedCode === 'RP01' || selectedCode === 'RP02'
      ? 'calculé à partir du module « Balance de recouvrement »'
      : selectedCode === 'NP02'
        ? 'calculé à partir du module « Registre des déclarations »'
        : selectedCode === 'NP03'
          ? 'calculé à partir du module « Registre des déclarations » (formule A)'
          : selectedCode === 'NP06'
            ? 'calculé à partir du module « Comptes individuels » (formule A)'
            : 'calculé à partir de la saisie manuelle ci-dessous';

  const resultBg: Record<string, string> = {
    conforme: 'border-emerald-200 bg-emerald-50/70',
    partiel: 'border-amber-200 bg-amber-50/70',
    non: 'border-red-200 bg-red-50/70',
    none: 'border-slate-200 bg-slate-50',
  };

  const propActions = ACTIONS_PROPOSEES[selectedCode] || [];
  const existActions = (state.actions || []).filter(
    (a) => a.indicateur === selectedCode,
  );

  const handleSave = () => {
    const n = num(numVal);
    const d = num(denVal);
    if (!d || d <= 0) {
      setErrorMsg('Le dénominateur doit être strictement supérieur à zéro.');
      return;
    }
    setErrorMsg(null);
    onSaveFiche(selectedCode, n, d);
  };

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <div className="text-xs font-semibold text-[#1b4a7a]">
          Contrôle indicateur par indicateur
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0b2545] text-balance">
          Fiches indicateurs
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
          Saisissez le numérateur et le dénominateur (ou consultez le résultat
          direct) pour calculer automatiquement le taux, le comparer à la norme
          CIPRES et déterminer l&apos;état de conformité. Chaque fiche propose
          également des actions correctives.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            {ind.code} — {ind.nom}
          </h2>
          <select
            aria-label="Sélectionner un indicateur"
            value={selectedCode}
            onChange={(e) => onSelectCode(e.target.value as IndicateurCode)}
            className="min-w-[280px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1b4a7a] focus:outline-none"
          >
            {(Object.keys(DOMAINES) as DomaineKey[]).map((dk) => (
              <optgroup key={dk} label={DOMAINES[dk].titre}>
                {DOMAINES[dk].codes.map((c) => {
                  const item = getIndicateur(c);
                  return (
                    <option key={c} value={c}>
                      {c} — {item?.nom}
                    </option>
                  );
                })}
              </optgroup>
            ))}
          </select>
        </div>

        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-2">
          <div className="border-b border-slate-100 py-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Définition
            </dt>
            <dd className="mt-0.5 text-xs text-slate-800">{ind.definition}</dd>
          </div>
          <div className="border-b border-slate-100 py-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Formule CIPRES
            </dt>
            <dd className="mt-1">
              <span className="inline-block rounded border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-[#0b2545]">
                {ind.formule}
              </span>
            </dd>
          </div>
          <div className="border-b border-slate-100 py-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Norme CIPRES
            </dt>
            <dd className="mt-0.5 text-xs font-semibold text-slate-800 tabular-nums">
              {normeLabel(ind)}
            </dd>
          </div>
          <div className="border-b border-slate-100 py-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Périodicité
            </dt>
            <dd className="mt-0.5 text-xs text-slate-800">
              {ind.periodicite}
            </dd>
          </div>
          <div className="border-b border-slate-100 py-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Service pilote proposé
            </dt>
            <dd className="mt-0.5 text-xs text-slate-800">{ind.pilote}</dd>
          </div>
          <div className="border-b border-slate-100 py-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Outil de suivi proposé
            </dt>
            <dd className="mt-0.5 text-xs text-slate-800">{ind.outil}</dd>
          </div>
        </dl>

        {editable ? (
          <div className="mt-4 border-t border-slate-200 pt-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="f-num"
                  className="text-xs font-semibold text-slate-700"
                >
                  {labels.num}
                </label>
                <input
                  id="f-num"
                  inputMode="numeric"
                  value={numVal}
                  onChange={(e) => setNumVal(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="f-den"
                  className="text-xs font-semibold text-slate-700"
                >
                  {labels.den}
                </label>
                <input
                  id="f-den"
                  inputMode="numeric"
                  value={denVal}
                  onChange={(e) => setDenVal(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
                />
              </div>
            </div>
            {errorMsg && (
              <p className="mt-2 text-xs font-medium text-red-700">
                {errorMsg}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSave}
                className="rounded-lg bg-[#1b4a7a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143961] whitespace-nowrap shrink-0"
              >
                Calculer et enregistrer
              </button>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  onClearFiche(selectedCode);
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] whitespace-nowrap shrink-0"
              >
                Effacer les valeurs
              </button>
              <span className="text-xs text-slate-500">
                Les montants sont saisis en FCFA (espaces tolérés).
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-sky-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
            <div>
              Cet indicateur est calculé automatiquement depuis son module
              opérationnel : <strong>{sourceDesc}</strong>.
            </div>
          </div>
        )}

        <div
          className={`mt-4 flex flex-wrap items-center gap-6 rounded-xl border px-4 py-3.5 ${resultBg[st.statut]}`}
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Taux calculé
            </div>
            <div className="mt-0.5 font-display text-2xl font-bold text-[#0b2545] tabular-nums">
              {st.valeur === null ? '—' : pct(st.valeur, 2)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Norme CIPRES
            </div>
            <div className="mt-1 text-xs font-semibold text-[#132437] tabular-nums">
              {normeLabel(ind)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              État de conformité
            </div>
            <div className="mt-1">
              <StatusTag statut={st.statut} />
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Écart
            </div>
            <div className="mt-1 text-xs font-medium text-slate-700 tabular-nums">
              {st.ecart === undefined || st.ecart === null
                ? 'Non applicable'
                : `${st.ecart > 0 ? '+' : ''}${fmt(st.ecart, 2)} pts`}
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <h3 className="mb-2 font-display text-xs font-bold uppercase tracking-wide text-[#0b2545]">
              Actions correctives proposées
            </h3>
            <ul className="space-y-2 text-xs">
              {propActions.map((p) => (
                <li
                  key={p}
                  className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-slate-700"
                >
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-2 font-display text-xs font-bold uppercase tracking-wide text-[#0b2545]">
              Actions inscrites ({existActions.length})
            </h3>
            {existActions.length ? (
              <ul className="space-y-2 text-xs">
                {existActions.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2"
                  >
                    <span className="text-slate-700">
                      <strong className="font-mono text-[#0b2545]">
                        {a.code}
                      </strong>{' '}
                      {a.description}
                    </span>
                    <span className="shrink-0 font-medium text-slate-600">
                      {a.statut}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">
                Aucune action inscrite pour cet indicateur.
              </p>
            )}
            <div className="mt-3">
              <button
                type="button"
                onClick={() => onNewAction(selectedCode, 'actions')}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] hover:text-[#1b4a7a] whitespace-nowrap shrink-0"
              >
                Inscrire une action
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
