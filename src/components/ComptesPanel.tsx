import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { PERIODES, uid } from '../data/referentiel';
import type {
  AnomalieCompte,
  AppState,
  CompteIndividuel,
} from '../types/cipres';
import {
  cptStats,
  exportComptesCSV,
  fcfa,
  num,
  pct,
} from '../utils/cipresMath';
import { KpiCard, ToneBadge } from './SharedUI';

export function ComptesPanel({
  state,
  onAdd,
  onDelete,
}: {
  state: AppState;
  onAdd: (item: CompteIndividuel) => void;
  onDelete: (id: string) => void;
}) {
  const [matricule, setMatricule] = useState('');
  const [nom, setNom] = useState('');
  const [organisme, setOrganisme] = useState('');
  const [periode, setPeriode] = useState('Mars 2026');
  const [salaire, setSalaire] = useState('');
  const [cotisation, setCotisation] = useState('');
  const [alimente, setAlimente] = useState<'Oui' | 'Non'>('Oui');
  const [anomalie, setAnomalie] = useState<AnomalieCompte>('Aucune');
  const [formError, setFormError] = useState<string | null>(null);
  const [filterAnomalie, setFilterAnomalie] = useState<'' | AnomalieCompte>('');

  const s = cptStats(state);

  const clearForm = () => {
    setMatricule('');
    setNom('');
    setOrganisme('');
    setPeriode('Mars 2026');
    setSalaire('');
    setCotisation('');
    setAlimente('Oui');
    setAnomalie('Aucune');
    setFormError(null);
  };

  const handleAdd = () => {
    const m = matricule.trim();
    const n = nom.trim();
    const o = organisme.trim();
    const sal = num(salaire);
    if (!m || !n || !o) {
      setFormError('Matricule, nom et organisme sont obligatoires.');
      return;
    }
    if (alimente === 'Oui' && sal <= 0) {
      setFormError(
        'Un compte alimenté doit comporter un salaire déclaré supérieur à zéro.',
      );
      return;
    }
    setFormError(null);
    onAdd({
      id: uid(),
      matricule: m,
      nom: n,
      organisme: o,
      periode,
      salaire: sal,
      cotisation: num(cotisation),
      alimente,
      anomalie,
    });
    clearForm();
  };

  const visibles = (state.comptes || []).filter(
    (c) => !filterAnomalie || c.anomalie === filterAnomalie,
  );
  const totSal = visibles.reduce((a, c) => a + num(c.salaire), 0);
  const totCot = visibles.reduce((a, c) => a + num(c.cotisation), 0);

  const situations = [
    {
      t: 'Déclaration absente',
      n: s.decAbsente,
      act: 'Recouvrement',
      txt: "La déclaration n'a pas été reçue : relancer l'employeur et traiter la période comme manquante (impact sur NP02).",
      tone: 'red' as const,
    },
    {
      t: 'Déclaration non payée',
      n: s.nonPayee,
      act: 'Recouvrement / Comptabilité',
      txt: "La déclaration a été reçue mais les cotisations n'ont pas été payées : procéder au recouvrement et au suivi des arriérés (impact sur RP01/RP02).",
      tone: 'amber' as const,
    },
    {
      t: 'Donnée non intégrée',
      n: s.nonIntegree,
      act: 'DSI / Carrières',
      txt: "Déclaration et paiement enregistrés mais les données n'ont pas été intégrées : corriger l'interface et régulariser le compte individuel (impact direct sur NP06).",
      tone: 'slate' as const,
    },
  ];

  const circuit = [
    ['1. Réception des déclarations', 'Recouvrement'],
    ['2. Contrôle des données déclarées', 'Carrières'],
    ['3. Rapprochement avec les paiements', 'Comptabilité'],
    ['4. Alimentation des comptes', 'DSI'],
    ['5. Contrôle de cohérence', 'Contrôle interne'],
    ['6. Régularisation et validation', 'Services concernés'],
  ];

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <div className="text-xs font-semibold text-[#1b4a7a]">
          Domaine 3 · NP06
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0b2545] text-balance">
          Comptes individuels et carrières
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
          Saisie des carrières des assurés : salaire déclaré, cotisation payée et
          compte alimenté. Calcul du taux NP06 et distinction des trois
          situations : déclaration absente, déclaration non payée et donnée non
          intégrée dans le système d&apos;information.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Comptes à alimenter"
          value={String(s.total)}
          note="Période de référence"
        />
        <KpiCard
          label="Correctement alimentés"
          value={String(s.alim)}
          note="FCFA intégrés en carrière"
          valueClass="text-emerald-700"
        />
        <KpiCard
          label="Taux NP06 (formule A)"
          value={s.np06A === null ? '—' : pct(s.np06A)}
          note="Norme ≥ 90 %"
          valueClass={
            s.np06A !== null && s.np06A >= 90
              ? 'text-emerald-700'
              : 'text-red-700'
          }
        />
        <KpiCard
          label="Taux NP06 (formule B)"
          value={s.np06B === null ? '—' : pct(s.np06B)}
          note="Sur les déclarations reçues"
        />
        <KpiCard
          label="Anomalies détectées"
          value={String(s.decAbsente + s.nonPayee + s.nonIntegree)}
          note="Les trois situations souvent confondues"
          valueClass="text-amber-700"
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Saisir une ligne de carrière
          </h2>
          <span className="text-xs text-slate-500">
            Salaire et cotisation en FCFA
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAdd();
          }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="flex flex-col gap-1">
            <label
              htmlFor="c-matricule"
              className="text-xs font-semibold text-slate-700"
            >
              Matricule assuré
            </label>
            <input
              id="c-matricule"
              value={matricule}
              onChange={(e) => setMatricule(e.target.value)}
              placeholder="00125"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="c-nom"
              className="text-xs font-semibold text-slate-700"
            >
              Nom et prénoms
            </label>
            <input
              id="c-nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Kossi Adjovi"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="c-organisme"
              className="text-xs font-semibold text-slate-700"
            >
              Organisme
            </label>
            <input
              id="c-organisme"
              value={organisme}
              onChange={(e) => setOrganisme(e.target.value)}
              placeholder="Société Togolaise de Banques"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="c-periode"
              className="text-xs font-semibold text-slate-700"
            >
              Période
            </label>
            <select
              id="c-periode"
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
              htmlFor="c-salaire"
              className="text-xs font-semibold text-slate-700"
            >
              Salaire déclaré
            </label>
            <input
              id="c-salaire"
              inputMode="numeric"
              value={salaire}
              onChange={(e) => setSalaire(e.target.value)}
              placeholder="350 000"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="c-cotisation"
              className="text-xs font-semibold text-slate-700"
            >
              Cotisation payée
            </label>
            <input
              id="c-cotisation"
              inputMode="numeric"
              value={cotisation}
              onChange={(e) => setCotisation(e.target.value)}
              placeholder="61 250"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="c-alimente"
              className="text-xs font-semibold text-slate-700"
            >
              Compte alimenté
            </label>
            <select
              id="c-alimente"
              value={alimente}
              onChange={(e) => setAlimente(e.target.value as 'Oui' | 'Non')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            >
              <option value="Oui">Oui</option>
              <option value="Non">Non</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="c-anomalie"
              className="text-xs font-semibold text-slate-700"
            >
              Type d&apos;anomalie
            </label>
            <select
              id="c-anomalie"
              value={anomalie}
              onChange={(e) => setAnomalie(e.target.value as AnomalieCompte)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            >
              <option value="Aucune">Aucune</option>
              <option value="Déclaration absente">Déclaration absente</option>
              <option value="Déclaration non payée">
                Déclaration non payée
              </option>
              <option value="Donnée non intégrée">Donnée non intégrée</option>
            </select>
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
            onClick={() => exportComptesCSV(state)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] whitespace-nowrap shrink-0"
          >
            Exporter CSV
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Tableau de contrôle des comptes individuels
          </h2>
          <select
            aria-label="Filtrer par situation"
            value={filterAnomalie}
            onChange={(e) =>
              setFilterAnomalie(e.target.value as '' | AnomalieCompte)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1b4a7a] focus:outline-none"
          >
            <option value="">Toutes les situations</option>
            <option value="Aucune">Conformes</option>
            <option value="Déclaration absente">Déclaration absente</option>
            <option value="Déclaration non payée">Déclaration non payée</option>
            <option value="Donnée non intégrée">Donnée non intégrée</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[900px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#0b2545]">
                <th className="px-3 py-2.5">Matricule</th>
                <th className="px-3 py-2.5">Assuré</th>
                <th className="px-3 py-2.5">Organisme</th>
                <th className="px-3 py-2.5">Période</th>
                <th className="px-3 py-2.5 text-right">Salaire déclaré</th>
                <th className="px-3 py-2.5 text-right">Cotisation payée</th>
                <th className="px-3 py-2.5">Compte alimenté</th>
                <th className="px-3 py-2.5">Anomalie</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibles.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-3 py-6 text-center italic text-slate-500"
                  >
                    Aucune ligne de carrière enregistrée.
                  </td>
                </tr>
              ) : (
                visibles.map((c) => {
                  const tone =
                    c.anomalie === 'Aucune'
                      ? 'green'
                      : c.anomalie === 'Déclaration absente'
                        ? 'red'
                        : c.anomalie === 'Déclaration non payée'
                          ? 'amber'
                          : 'slate';
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2 font-mono">{c.matricule}</td>
                      <td className="px-3 py-2 font-medium text-[#132437]">
                        {c.nom}
                      </td>
                      <td className="min-w-[180px] px-3 py-2 text-slate-700">
                        {c.organisme}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {c.periode}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                        {num(c.salaire) ? fcfa(c.salaire) : '—'}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                        {num(c.cotisation) ? fcfa(c.cotisation) : '—'}
                      </td>
                      <td className="px-3 py-2">
                        <ToneBadge
                          tone={c.alimente === 'Oui' ? 'green' : 'red'}
                        >
                          {c.alimente}
                        </ToneBadge>
                      </td>
                      <td className="px-3 py-2">
                        <ToneBadge tone={tone}>{c.anomalie}</ToneBadge>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDelete(c.id)}
                          title="Supprimer"
                          aria-label={`Supprimer ${c.nom}`}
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
                <td colSpan={4} className="px-3 py-2.5 tabular-nums">
                  Total affiché ({visibles.length} ligne(s))
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fcfa(totSal)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fcfa(totCot)}
                </td>
                <td colSpan={3} />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-stretch">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0b2545]">
              Distinction des trois situations
            </h2>
            <span className="text-xs text-slate-500">
              Nature de la régularisation
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {situations.map((x) => (
              <div key={x.t} className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-xs font-semibold text-[#0b2545]">
                    {x.t}
                  </strong>
                  <ToneBadge tone={x.tone}>
                    <span className="tabular-nums">{x.n} cas</span>
                  </ToneBadge>
                </div>
                <p className="mt-1 text-xs text-slate-600">{x.txt}</p>
                <div className="mt-1 text-[11px] text-slate-500">
                  Service intervenant : {x.act}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 font-display text-base font-bold text-[#0b2545]">
            Circuit de contrôle
          </h2>
          <ol className="space-y-2 text-xs">
            {circuit.map(([step, owner]) => (
              <li
                key={step}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2"
              >
                <span className="text-slate-700">{step}</span>
                <strong className="font-semibold text-[#0b2545]">
                  {owner}
                </strong>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
