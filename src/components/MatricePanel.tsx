import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { DOMAINES, INDICATEURS, getIndicateur } from '../data/referentiel';
import type { AppState, DomaineKey, IndicateurCode } from '../types/cipres';
import { computeAllStatuses, normeLabel } from '../utils/cipresMath';
import { StatusTag, ToneBadge } from './SharedUI';

export function MatricePanel({
  state,
  onOpenFiche,
}: {
  state: AppState;
  onOpenFiche: (code: IndicateurCode) => void;
}) {
  const [filtre, setFiltre] = useState<'' | DomaineKey>('');
  const st = computeAllStatuses(state);

  const rows = INDICATEURS.filter((i) => !filtre || i.domaine === filtre);

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <div className="text-xs font-semibold text-[#1b4a7a]">
          Cadre de référence
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0b2545] text-balance">
          Matrice de référence CIPRES – CRT
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
          Pour chaque indicateur : définition, formule, norme CIPRES,
          périodicité, données nécessaires, service pilote proposé, services
          associés et outil de suivi proposé. Les exigences CIPRES proviennent du
          document étudié ; les propositions d&apos;organisation interne doivent
          être validées par la Direction Générale.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
        <div>
          Le référentiel distingue les{' '}
          <strong>ratios prudentiels (RP)</strong>, dont les normes doivent être
          respectées, des <strong>indicateurs de performance (NP)</strong>, qui
          permettent d&apos;apprécier l&apos;efficacité de la gestion.
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Matrice générale de conformité
          </h2>
          <select
            aria-label="Filtrer par domaine"
            value={filtre}
            onChange={(e) => setFiltre(e.target.value as '' | DomaineKey)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1b4a7a] focus:outline-none"
          >
            <option value="">Tous les domaines</option>
            <option value="recouvrement">1 · Recouvrement des cotisations</option>
            <option value="declarations">2 · Suivi des déclarations</option>
            <option value="comptes">3 · Comptes individuels</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#0b2545]">
                <th className="px-3 py-2.5">Code</th>
                <th className="px-3 py-2.5">Indicateur</th>
                <th className="px-3 py-2.5">Norme CIPRES</th>
                <th className="px-3 py-2.5">Service pilote proposé</th>
                <th className="px-3 py-2.5">Périodicité</th>
                <th className="px-3 py-2.5">Priorité</th>
                <th className="px-3 py-2.5">État actuel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((i) => (
                <tr key={i.code} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5 font-mono font-semibold text-[#1b4a7a]">
                    {i.code}
                  </td>
                  <td className="min-w-[240px] px-3 py-2.5 font-medium text-[#132437]">
                    {i.nom}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums whitespace-nowrap">
                    {normeLabel(i)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">{i.pilote}</td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {i.periodicite}
                  </td>
                  <td className="px-3 py-2.5">
                    <ToneBadge tone={i.priorite === 'Haute' ? 'red' : 'amber'}>
                      {i.priorite}
                    </ToneBadge>
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusTag statut={st[i.code].statut} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Fiches de référence détaillées
          </h2>
          <span className="text-xs text-slate-500">
            Définition, formule, données et outils de suivi
          </span>
        </div>

        <div className="space-y-6">
          {(Object.keys(DOMAINES) as DomaineKey[]).map((key) => {
            if (filtre && key !== filtre) return null;
            const dm = DOMAINES[key];
            return (
              <div key={key}>
                <h3 className="border-b-2 border-slate-200 pb-1.5 font-display text-sm font-bold text-[#0b2545]">
                  {dm.titre}
                </h3>
                <p className="mt-1.5 mb-3 text-xs text-slate-600">{dm.desc}</p>
                <div className="space-y-3">
                  {dm.codes.map((code) => {
                    const i = getIndicateur(code);
                    if (!i) return null;
                    return (
                      <div
                        key={code}
                        className="rounded-lg border border-slate-200 bg-slate-50/50 p-4"
                      >
                        <div className="mb-2.5 flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-xs font-bold text-[#1b4a7a]">
                              {i.code}
                            </span>
                            <span className="ml-2 text-sm font-semibold text-[#132437]">
                              {i.nom}
                            </span>
                          </div>
                          <StatusTag statut={st[code].statut} />
                        </div>

                        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-2">
                          <div className="border-b border-slate-200/70 py-1.5">
                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Définition
                            </dt>
                            <dd className="mt-0.5 text-xs text-slate-800">
                              {i.definition}
                            </dd>
                          </div>
                          <div className="border-b border-slate-200/70 py-1.5">
                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Formule
                            </dt>
                            <dd className="mt-1">
                              <span className="inline-block rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-[#0b2545]">
                                {i.formule}
                              </span>
                            </dd>
                          </div>
                          <div className="border-b border-slate-200/70 py-1.5">
                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Norme CIPRES
                            </dt>
                            <dd className="mt-0.5 text-xs font-medium text-slate-800 tabular-nums">
                              {normeLabel(i)}
                            </dd>
                          </div>
                          <div className="border-b border-slate-200/70 py-1.5">
                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Périodicité
                            </dt>
                            <dd className="mt-0.5 text-xs text-slate-800">
                              {i.periodicite}
                            </dd>
                          </div>
                          <div className="border-b border-slate-200/70 py-1.5">
                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Données nécessaires
                            </dt>
                            <dd className="mt-0.5 text-xs text-slate-800">
                              {i.donnees}
                            </dd>
                          </div>
                          <div className="border-b border-slate-200/70 py-1.5">
                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Service pilote proposé
                            </dt>
                            <dd className="mt-0.5 text-xs text-slate-800">
                              {i.pilote}
                            </dd>
                          </div>
                          <div className="border-b border-slate-200/70 py-1.5">
                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Services associés
                            </dt>
                            <dd className="mt-0.5 text-xs text-slate-800">
                              {i.associes}
                            </dd>
                          </div>
                          <div className="border-b border-slate-200/70 py-1.5">
                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                              Outil de suivi proposé
                            </dt>
                            <dd className="mt-0.5 text-xs text-slate-800">
                              {i.outil}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => onOpenFiche(code)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] hover:text-[#1b4a7a] whitespace-nowrap shrink-0"
                          >
                            Ouvrir la fiche de calcul
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Les sept questions de la matrice
          </h2>
          <span className="text-xs text-slate-500">
            Méthodologie de contrôle interne
          </span>
        </div>

        <ul className="space-y-2 text-xs">
          {[
            [
              '1. Quel indicateur la CIPRES demande-t-elle de suivre ?',
              'Matrice générale',
            ],
            ['2. Que mesure exactement cet indicateur ?', 'Définition'],
            [
              '3. Comment doit-il être calculé ?',
              'Formule et module de calcul',
            ],
            [
              '4. Quelle norme ou quel seuil doit être respecté ?',
              'Norme CIPRES',
            ],
            [
              '5. Quelles données doivent être collectées ?',
              'Données nécessaires',
            ],
            [
              '6. Quel service doit produire, contrôler ou exploiter ces données ?',
              'Service pilote et associés',
            ],
            [
              '7. Quel est le niveau de conformité actuel de la CRT ?',
              'État calculé',
            ],
          ].map(([q, r]) => (
            <li
              key={q}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
            >
              <span className="text-slate-700">{q}</span>
              <strong className="font-semibold text-[#0b2545]">{r}</strong>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
