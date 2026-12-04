import React from 'react';
import { Flag } from 'lucide-react';
import { DOMAINES, INDICATEURS, getIndicateur } from '../data/referentiel';
import type {
  AppState,
  DomaineKey,
  IndicateurCode,
  PanelKey,
} from '../types/cipres';
import {
  computeAllStatuses,
  fmt,
  normeLabel,
  pct,
} from '../utils/cipresMath';
import { GaugeRing, KpiCard, ProgressBar, StatusTag } from './SharedUI';

export function DashboardPanel({
  state,
  onOpenFiche,
  onNavigate,
}: {
  state: AppState;
  onOpenFiche: (code: IndicateurCode) => void;
  onNavigate: (panel: PanelKey) => void;
}) {
  const st = computeAllStatuses(state);
  const counts = { conforme: 0, partiel: 0, non: 0, none: 0 };
  for (const ind of INDICATEURS) {
    counts[st[ind.code].statut]++;
  }
  const evalues = counts.conforme + counts.partiel + counts.non;
  const score = evalues ? Math.round((counts.conforme / evalues) * 100) : 0;

  const alerts = INDICATEURS.filter(
    (i) => st[i.code].statut === 'non' || st[i.code].statut === 'partiel',
  );

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <div className="text-xs font-semibold text-[#1b4a7a]">
          Direction Générale · Tableau de bord
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0b2545] text-balance">
          Tableau de bord de conformité CIPRES
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
          Situation de la CRT au regard des normes du référentiel CIPRES,
          indicateur par indicateur, sur les trois domaines prioritaires :
          recouvrement des cotisations, suivi des déclarations et alimentation
          des comptes individuels des assurés.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <Flag className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div>
          <strong>Note de prudence :</strong> la version du référentiel CIPRES
          étudiée est une <strong>« version projet » (V_1-1)</strong>. Son
          statut réglementaire officiel doit être vérifié avant toute
          présentation comme référentiel définitif. Voir l&apos;onglet{' '}
          <button
            type="button"
            onClick={() => onNavigate('prudence')}
            className="font-semibold underline hover:text-amber-950"
          >
            Note de prudence
          </button>
          .
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Indicateurs suivis"
          value={String(INDICATEURS.length)}
          note="3 domaines prioritaires"
        />
        <KpiCard
          label="Conformes"
          value={String(counts.conforme)}
          note="Norme CIPRES respectée"
          valueClass="text-emerald-700"
        />
        <KpiCard
          label="Partiellement conformes"
          value={String(counts.partiel)}
          note="Proche de la norme"
          valueClass="text-amber-700"
        />
        <KpiCard
          label="Non conformes"
          value={String(counts.non)}
          note="Action corrective requise"
          valueClass="text-red-700"
        />
        <KpiCard
          label="Taux de conformité"
          value={`${score} %`}
          note={
            evalues
              ? `${counts.conforme} sur ${evalues} indicateurs évalués`
              : 'Aucun indicateur évalué'
          }
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            État des 10 indicateurs
          </h2>
          <span className="text-xs text-slate-500">
            Cliquez sur une carte pour ouvrir la fiche détaillée
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {INDICATEURS.map((i) => {
            const s = st[i.code];
            return (
              <button
                key={i.code}
                type="button"
                onClick={() => onOpenFiche(i.code)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1b4a7a]/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs font-semibold text-[#1b4a7a]">
                        {i.code} · {i.type}
                      </div>
                      <div className="mt-1 min-h-[38px] text-sm font-semibold text-[#132437] group-hover:text-[#0b2545]">
                        {i.nom}
                      </div>
                    </div>
                    <StatusTag statut={s.statut} />
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <GaugeRing valeur={s.valeur} statut={s.statut} />
                    <div className="text-xs text-slate-600 leading-relaxed">
                      <strong className="block text-[#132437]">
                        Norme CIPRES
                      </strong>
                      <span>{normeLabel(i)}</span>
                      <div className="mt-1 tabular-nums">
                        {s.valeur === null
                          ? 'Aucune donnée calculée'
                          : `Valeur : ${pct(s.valeur)}`}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-slate-200 pt-2.5 text-[11.5px] text-slate-500">
                  <span className="truncate">{i.pilote}</span>
                  <span className="shrink-0">
                    {i.periodicite.split(',')[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0b2545]">
              Synthèse par domaine
            </h2>
            <span className="text-xs text-slate-500">
              Valeurs calculées à partir des saisies
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {(Object.keys(DOMAINES) as DomaineKey[]).map((key) => {
              const dm = DOMAINES[key];
              const c = { conforme: 0, partiel: 0, non: 0, none: 0 };
              for (const code of dm.codes) {
                c[st[code].statut]++;
              }
              const ev = c.conforme + c.partiel + c.non;
              const taux = ev ? Math.round((c.conforme / ev) * 100) : 0;
              const tone = taux >= 80 ? 'ok' : taux >= 40 ? 'warn' : 'bad';

              return (
                <div key={key} className="py-3 first:pt-1 last:pb-1">
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <strong className="text-sm font-semibold text-[#0b2545]">
                      {dm.titre}
                    </strong>
                    <span className="text-xs text-slate-600 tabular-nums">
                      {c.conforme}/{ev} conformes
                    </span>
                  </div>
                  <ProgressBar value={taux} tone={tone} />
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
                    <span className="font-medium text-emerald-700">
                      {c.conforme} conforme(s)
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-medium text-amber-700">
                      {c.partiel} partiel(s)
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-medium text-red-700">
                      {c.non} non conforme(s)
                    </span>
                    {c.none > 0 && (
                      <>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-slate-500">
                          {c.none} non évalué(s)
                        </span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0b2545]">
                Alertes de conformité
              </h2>
              <span className="text-xs text-slate-500">
                Indicateurs non conformes
              </span>
            </div>

            {!alerts.length ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800">
                Tous les indicateurs évalués respectent la norme CIPRES.
              </div>
            ) : (
              <ul className="space-y-2">
                {alerts.map((i) => {
                  const s = st[i.code];
                  const ecartTxt =
                    s.ecart === undefined || s.ecart === null
                      ? ''
                      : ` · écart ${s.ecart > 0 ? '+' : ''}${fmt(s.ecart, 1)} pts`;
                  const indObj = getIndicateur(i.code);
                  return (
                    <li
                      key={i.code}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenFiche(i.code)}
                        className="text-left text-slate-700 hover:text-[#0b2545]"
                      >
                        <strong className="font-mono text-[#0b2545]">
                          {i.code}
                        </strong>{' '}
                        — {indObj?.nom}
                        <span className="text-slate-500 tabular-nums">
                          {ecartTxt}
                        </span>
                      </button>
                      <StatusTag statut={s.statut} />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('actions')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] hover:text-[#1b4a7a] whitespace-nowrap shrink-0"
            >
              Voir les actions correctives
            </button>
            <button
              type="button"
              onClick={() => onNavigate('fiches')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] hover:text-[#1b4a7a] whitespace-nowrap shrink-0"
            >
              Ouvrir les fiches
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
