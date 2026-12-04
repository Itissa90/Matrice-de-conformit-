import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { PERIODES, uid } from '../data/referentiel';
import type { AppState, BalanceLigne, IndicateurCode } from '../types/cipres';
import {
  arecouvrerDe,
  balStats,
  evaluer,
  exportBalanceCSV,
  fcfa,
  fmt,
  num,
  pct,
} from '../utils/cipresMath';
import { KpiCard, ProgressBar, StatusTag, ToneBadge } from './SharedUI';

export function BalancePanel({
  state,
  onAdd,
  onDelete,
  onOpenFiche,
}: {
  state: AppState;
  onAdd: (item: BalanceLigne) => void;
  onDelete: (id: string) => void;
  onOpenFiche: (code: IndicateurCode) => void;
}) {
  const [organisme, setOrganisme] = useState('');
  const [periode, setPeriode] = useState('Mars 2026');
  const [declarees, setDeclarees] = useState('');
  const [encaissees, setEncaissees] = useState('');
  const [restant, setRestant] = useState('');
  const [arrieres, setArrieres] = useState('');
  const [redressements, setRedressements] = useState('');
  const [remises, setRemises] = useState('');
  const [nonvaleur, setNonvaleur] = useState('');
  const [encaisseesPeriode, setEncaisseesPeriode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const t = balStats(state);
  const rp01st = evaluer('RP01', t.rp01);
  const rp02st = evaluer('RP02', t.rp02);

  const clearForm = () => {
    setOrganisme('');
    setPeriode('Mars 2026');
    setDeclarees('');
    setEncaissees('');
    setRestant('');
    setArrieres('');
    setRedressements('');
    setRemises('');
    setNonvaleur('');
    setEncaisseesPeriode('');
    setFormError(null);
  };

  const handleAdd = () => {
    const org = organisme.trim();
    const dec = num(declarees);
    if (!org) {
      setFormError("Indiquez l'organisme.");
      return;
    }
    if (!dec || dec <= 0) {
      setFormError(
        'Les cotisations déclarées doivent être supérieures à zéro.',
      );
      return;
    }
    setFormError(null);
    onAdd({
      id: uid(),
      organisme: org,
      periode,
      declarees: dec,
      encaissees: num(encaissees),
      restant: num(restant),
      arrieres: num(arrieres),
      redressements: num(redressements),
      remises: num(remises),
      nonvaleur: num(nonvaleur),
      encaisseesPeriode: num(encaisseesPeriode),
    });
    clearForm();
  };

  const perSummary: Record<
    string,
    { dec: number; enc: number; rec: number }
  > = {};
  for (const b of state.balance || []) {
    if (!perSummary[b.periode]) {
      perSummary[b.periode] = { dec: 0, enc: 0, rec: 0 };
    }
    perSummary[b.periode].dec += num(b.declarees);
    perSummary[b.periode].enc += num(b.encaissees);
    perSummary[b.periode].rec += arecouvrerDe(b);
  }

  const risques = (state.balance || [])
    .map((b) => ({
      id: b.id,
      organisme: b.organisme,
      periode: b.periode,
      reste: num(b.restant),
      taux: num(b.declarees)
        ? (num(b.encaissees) / num(b.declarees)) * 100
        : null,
    }))
    .filter((x) => x.taux !== null && x.taux < 90)
    .sort((a, b) => b.reste - a.reste)
    .slice(0, 6);

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <div className="text-xs font-semibold text-[#1b4a7a]">
          Domaine 1 · RP01 et RP02
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0b2545] text-balance">
          Balance de recouvrement
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
          Saisie par organisme et par période des cotisations déclarées,
          encaissées, restant à recouvrer, arriérés, redressements, remises et
          admissions en non-valeur. Calcul automatique des ratios prudentiels
          RP01 et RP02.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Cotisations déclarées"
          value={fmt(t.declarees, 0)}
          note="FCFA · toutes lignes"
        />
        <KpiCard
          label="Encaissées à date d'exigibilité"
          value={fmt(t.encaissees, 0)}
          note="FCFA"
          valueClass="text-emerald-700"
        />
        <KpiCard
          label="RP01"
          value={t.rp01 === null ? '—' : pct(t.rp01)}
          note={`Norme ≥ 90 %${t.rp01 !== null ? ` · écart ${t.rp01 - 90 > 0 ? '+' : ''}${fmt(t.rp01 - 90, 1)} pts` : ''}`}
          valueClass={
            t.rp01 !== null && t.rp01 >= 90
              ? 'text-emerald-700'
              : t.rp01 !== null
                ? 'text-red-700'
                : 'text-slate-500'
          }
        />
        <KpiCard
          label="RP02"
          value={t.rp02 === null ? '—' : pct(t.rp02)}
          note={`Norme ≥ 75 %${t.rp02 !== null ? ` · écart ${t.rp02 - 75 > 0 ? '+' : ''}${fmt(t.rp02 - 75, 1)} pts` : ''}`}
          valueClass={
            t.rp02 !== null && t.rp02 >= 75
              ? 'text-emerald-700'
              : t.rp02 !== null
                ? 'text-amber-700'
                : 'text-slate-500'
          }
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Ajouter une ligne de balance
          </h2>
          <span className="text-xs text-slate-500">
            Montants en FCFA · dates d&apos;exigibilité
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAdd();
          }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div className="flex flex-col gap-1">
            <label
              htmlFor="b-organisme"
              className="text-xs font-semibold text-slate-700"
            >
              Organisme
            </label>
            <input
              id="b-organisme"
              value={organisme}
              onChange={(e) => setOrganisme(e.target.value)}
              placeholder="Société Togolaise de Banques"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="b-periode"
              className="text-xs font-semibold text-slate-700"
            >
              Période
            </label>
            <select
              id="b-periode"
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            >
              {PERIODES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="b-declarees"
              className="text-xs font-semibold text-slate-700"
            >
              Cotisations déclarées
            </label>
            <input
              id="b-declarees"
              inputMode="numeric"
              value={declarees}
              onChange={(e) => setDeclarees(e.target.value)}
              placeholder="180 000 000"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="b-encaissees"
              className="text-xs font-semibold text-slate-700"
            >
              Encaissées à date d&apos;exigibilité
            </label>
            <input
              id="b-encaissees"
              inputMode="numeric"
              value={encaissees}
              onChange={(e) => setEncaissees(e.target.value)}
              placeholder="160 000 000"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="b-restant"
              className="text-xs font-semibold text-slate-700"
            >
              Restant à recouvrer
            </label>
            <input
              id="b-restant"
              inputMode="numeric"
              value={restant}
              onChange={(e) => setRestant(e.target.value)}
              placeholder="20 000 000"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="b-arrieres"
              className="text-xs font-semibold text-slate-700"
            >
              Arriérés en début de période
            </label>
            <input
              id="b-arrieres"
              inputMode="numeric"
              value={arrieres}
              onChange={(e) => setArrieres(e.target.value)}
              placeholder="35 000 000"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="b-redressements"
              className="text-xs font-semibold text-slate-700"
            >
              Redressements / taxations d&apos;office
            </label>
            <input
              id="b-redressements"
              inputMode="numeric"
              value={redressements}
              onChange={(e) => setRedressements(e.target.value)}
              placeholder="4 000 000"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="b-remises"
              className="text-xs font-semibold text-slate-700"
            >
              Remises sur créances
            </label>
            <input
              id="b-remises"
              inputMode="numeric"
              value={remises}
              onChange={(e) => setRemises(e.target.value)}
              placeholder="1 500 000"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="b-nonvaleur"
              className="text-xs font-semibold text-slate-700"
            >
              Admissions en non-valeur
            </label>
            <input
              id="b-nonvaleur"
              inputMode="numeric"
              value={nonvaleur}
              onChange={(e) => setNonvaleur(e.target.value)}
              placeholder="800 000"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="b-encaissees-periode"
              className="text-xs font-semibold text-slate-700"
            >
              Encaissé sur la période (RP02)
            </label>
            <input
              id="b-encaissees-periode"
              inputMode="numeric"
              value={encaisseesPeriode}
              onChange={(e) => setEncaisseesPeriode(e.target.value)}
              placeholder="205 000 000"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
            <span className="text-[11px] text-slate-500">
              Inclut les encaissements sur arriérés antérieurs
            </span>
          </div>
        </form>

        {formError && (
          <p className="mt-2.5 text-xs font-medium text-red-700">
            {formError}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleAdd}
            className="rounded-lg bg-[#1b4a7a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143961] whitespace-nowrap shrink-0"
          >
            Ajouter la ligne
          </button>
          <button
            type="button"
            onClick={clearForm}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] whitespace-nowrap shrink-0"
          >
            Vider le formulaire
          </button>
          <button
            type="button"
            onClick={() => exportBalanceCSV(state)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] whitespace-nowrap shrink-0"
          >
            Exporter CSV
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Balance de recouvrement par organisme et période
          </h2>
          <span className="text-xs text-slate-500">
            RP02 = encaissé ÷ (arriérés + déclarées + redressements − remises −
            non-valeurs)
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[1180px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#0b2545]">
                <th className="px-3 py-2.5">Organisme</th>
                <th className="px-3 py-2.5">Période</th>
                <th className="px-3 py-2.5 text-right">Déclarées</th>
                <th className="px-3 py-2.5 text-right">Encaissées</th>
                <th className="px-3 py-2.5 text-right">Restant dû</th>
                <th className="px-3 py-2.5 text-right">Arriérés</th>
                <th className="px-3 py-2.5 text-right">Redressements</th>
                <th className="px-3 py-2.5 text-right">Remises</th>
                <th className="px-3 py-2.5 text-right">Non-valeurs</th>
                <th className="px-3 py-2.5 text-right">À recouvrer</th>
                <th className="px-3 py-2.5">RP01</th>
                <th className="px-3 py-2.5">RP02</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(state.balance || []).length === 0 ? (
                <tr>
                  <td
                    colSpan={13}
                    className="px-3 py-6 text-center italic text-slate-500"
                  >
                    Aucune ligne de balance enregistrée.
                  </td>
                </tr>
              ) : (
                state.balance.map((b) => {
                  const r1 = num(b.declarees)
                    ? (num(b.encaissees) / num(b.declarees)) * 100
                    : null;
                  const aRec = arecouvrerDe(b);
                  const r2 = aRec
                    ? (num(b.encaisseesPeriode) / aRec) * 100
                    : null;
                  const tone1 =
                    r1 === null
                      ? 'slate'
                      : r1 >= 90
                        ? 'green'
                        : r1 >= 81
                          ? 'amber'
                          : 'red';
                  const tone2 =
                    r2 === null
                      ? 'slate'
                      : r2 >= 75
                        ? 'green'
                        : r2 >= 67
                          ? 'amber'
                          : 'red';
                  return (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="min-w-[200px] px-3 py-2 font-medium text-[#132437]">
                        {b.organisme}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {b.periode}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                        {fmt(b.declarees, 0)}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                        {fmt(b.encaissees, 0)}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                        {fmt(b.restant, 0)}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                        {fmt(b.arrieres, 0)}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                        {fmt(b.redressements, 0)}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                        {fmt(b.remises, 0)}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                        {fmt(b.nonvaleur, 0)}
                      </td>
                      <td className="px-3 py-2 text-right font-medium tabular-nums whitespace-nowrap">
                        {fmt(aRec, 0)}
                      </td>
                      <td className="px-3 py-2">
                        <ToneBadge tone={tone1}>
                          <span className="tabular-nums">
                            {r1 === null ? '—' : pct(r1)}
                          </span>
                        </ToneBadge>
                      </td>
                      <td className="px-3 py-2">
                        <ToneBadge tone={tone2}>
                          <span className="tabular-nums">
                            {r2 === null ? '—' : pct(r2)}
                          </span>
                        </ToneBadge>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDelete(b.id)}
                          title="Supprimer"
                          aria-label={`Supprimer ${b.organisme} ${b.periode}`}
                          className="rounded-md border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-[#0b2545]">
                <td className="px-3 py-2.5">Total</td>
                <td />
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fmt(t.declarees, 0)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fmt(t.encaissees, 0)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fmt(t.restant, 0)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fmt(t.arrieres, 0)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fmt(t.redressements, 0)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fmt(t.remises, 0)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fmt(t.nonvaleur, 0)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fmt(t.arecouvrer, 0)}
                </td>
                <td className="px-3 py-2.5">
                  <StatusTag statut={rp01st.statut} />
                </td>
                <td className="px-3 py-2.5">
                  <StatusTag statut={rp02st.statut} />
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-stretch">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0b2545]">
              Détail RP01 / RP02
            </h2>
            <span className="text-xs text-slate-500">
              Comparaison aux normes CIPRES
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {Object.keys(perSummary).length === 0 ? (
              <p className="text-xs text-slate-500">Aucune donnée.</p>
            ) : (
              Object.keys(perSummary).map((p) => {
                const o = perSummary[p];
                const v1 = o.dec ? (o.enc / o.dec) * 100 : null;
                const st1 = evaluer('RP01', v1);
                const tone =
                  v1 !== null && v1 >= 90
                    ? 'ok'
                    : v1 !== null && v1 >= 81
                      ? 'warn'
                      : 'bad';
                return (
                  <div key={p} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <strong className="text-xs font-semibold text-[#0b2545]">
                        {p}
                      </strong>
                      <StatusTag statut={st1.statut} />
                    </div>
                    <ProgressBar value={v1 || 0} tone={tone} />
                    <div className="mt-1.5 text-[11.5px] text-slate-600 tabular-nums">
                      RP01 {pct(v1)} · déclarées {fcfa(o.dec)} · encaissées{' '}
                      {fcfa(o.enc)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="mb-3 font-display text-base font-bold text-[#0b2545]">
              Créances à risque
            </h2>
            {risques.length === 0 ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                Aucun organisme sous le seuil de 90 %.
              </div>
            ) : (
              <ul className="space-y-2 text-xs">
                {risques.map((x) => (
                  <li
                    key={x.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2"
                  >
                    <div>
                      <div className="font-medium text-[#132437]">
                        {x.organisme}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {x.periode} · restant dû {fcfa(x.reste)}
                      </div>
                    </div>
                    <strong className="shrink-0 font-semibold text-red-700 tabular-nums">
                      {pct(x.taux)}
                    </strong>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenFiche('NP04')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] hover:text-[#1b4a7a] whitespace-nowrap shrink-0"
            >
              Fiche NP04
            </button>
            <button
              type="button"
              onClick={() => onOpenFiche('NP05')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] hover:text-[#1b4a7a] whitespace-nowrap shrink-0"
            >
              Fiche NP05
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
