import React, { useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { PERIODES, uid } from '../data/referentiel';
import type {
  AppState,
  CanalDeclaration,
  Declaration,
  StatutDeclaration,
} from '../types/cipres';
import {
  declStats,
  exportDeclarationsCSV,
  fcfa,
  fmtDate,
  num,
  parseDeclarationsCSV,
  pct,
  retardJours,
} from '../utils/cipresMath';
import { KpiCard, ProgressBar, ToneBadge } from './SharedUI';

export function DeclarationsPanel({
  state,
  onAdd,
  onDelete,
  onImport,
}: {
  state: AppState;
  onAdd: (item: Declaration) => void;
  onDelete: (id: string) => void;
  onImport: (items: Declaration[]) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [matricule, setMatricule] = useState('');
  const [organisme, setOrganisme] = useState('');
  const [periode, setPeriode] = useState('Mars 2026');
  const [dateRec, setDateRec] = useState('');
  const [statut, setStatut] = useState<StatutDeclaration>('Reçue');
  const [canal, setCanal] = useState<CanalDeclaration>('Télédéclaration');
  const [montant, setMontant] = useState('');
  const [obs, setObs] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [importNote, setImportNote] = useState('');

  const [filterPeriode, setFilterPeriode] = useState('');
  const [filterStatut, setFilterStatut] = useState<'' | StatutDeclaration>('');

  const s = declStats(state);

  const clearForm = () => {
    setMatricule('');
    setOrganisme('');
    setPeriode('Mars 2026');
    setDateRec('');
    setStatut('Reçue');
    setCanal('Télédéclaration');
    setMontant('');
    setObs('');
    setFormError(null);
  };

  const handleAdd = () => {
    const m = matricule.trim().toUpperCase();
    const o = organisme.trim();
    if (!m || !o) {
      setFormError("Le matricule et l'organisme sont obligatoires.");
      return;
    }
    if (statut !== 'Manquante' && !dateRec) {
      setFormError(
        'Pour une déclaration reçue ou tardive, indiquez la date de réception.',
      );
      return;
    }
    setFormError(null);
    onAdd({
      id: uid(),
      matricule: m,
      organisme: o,
      periode,
      dateRec: statut === 'Manquante' ? null : dateRec || null,
      statut,
      canal,
      montant: statut === 'Manquante' ? 0 : num(montant),
      obs: obs.trim(),
    });
    clearForm();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = String(ev.target?.result || '');
        const items = parseDeclarationsCSV(text);
        onImport(items);
        setImportNote(`${items.length} ligne(s) importée(s).`);
      } catch {
        setImportNote('Erreur de lecture du fichier CSV.');
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const visibles = (state.declarations || []).filter(
    (d) =>
      (!filterPeriode || d.periode === filterPeriode) &&
      (!filterStatut || d.statut === filterStatut),
  );
  const montantAffiche = visibles.reduce((acc, d) => acc + num(d.montant), 0);

  const manquantes = (state.declarations || []).filter(
    (d) => d.statut === 'Manquante',
  );
  const tardives = (state.declarations || []).filter(
    (d) => d.statut === 'Tardive',
  );

  const byOrg: Record<
    string,
    {
      matricule: string;
      organisme: string;
      esp: number;
      rec: number;
      tard: number;
      manq: number;
      tel: number;
      montant: number;
    }
  > = {};

  for (const d of state.declarations || []) {
    const k = d.matricule || d.organisme;
    if (!byOrg[k]) {
      byOrg[k] = {
        matricule: d.matricule,
        organisme: d.organisme,
        esp: 0,
        rec: 0,
        tard: 0,
        manq: 0,
        tel: 0,
        montant: 0,
      };
    }
    const o = byOrg[k];
    o.esp++;
    if (d.statut === 'Reçue') o.rec++;
    else if (d.statut === 'Tardive') {
      o.rec++;
      o.tard++;
    } else {
      o.manq++;
    }
    if (d.canal === 'Télédéclaration') o.tel++;
    o.montant += num(d.montant);
  }
  const orgRows = Object.keys(byOrg)
    .sort()
    .map((k) => byOrg[k]);

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <div className="text-xs font-semibold text-[#1b4a7a]">
          Domaine 2 · NP02 et NP03
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0b2545] text-balance">
          Registre des déclarations
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
          Registre centralisé des déclarations de salaires et cotisations par
          organisme et par période. Permet de produire automatiquement la liste
          des déclarations manquantes, celle des retards, le taux de déclaration
          par organisme et le taux global.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Déclarations attendues"
          value={String(s.attendues)}
          note="Employeurs actifs, non suspendus, non radiés"
        />
        <KpiCard
          label="Reçues (incl. tardives)"
          value={String(s.recues)}
          note="Date de réception enregistrée"
          valueClass="text-emerald-700"
        />
        <KpiCard
          label="Manquantes"
          value={String(s.manquantes)}
          note="Relance nécessaire"
          valueClass="text-red-700"
        />
        <KpiCard
          label="Reçues avec retard"
          value={String(s.tardives)}
          note="Après l'échéance"
          valueClass="text-amber-700"
        />
        <KpiCard
          label="Taux global NP02"
          value={s.np02 === null ? '—' : pct(s.np02)}
          note="Norme CIPRES ≥ 90 %"
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Ajouter une ligne de déclaration
          </h2>
          <span className="text-xs text-slate-500">Montants en FCFA</span>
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
              htmlFor="d-matricule"
              className="text-xs font-semibold text-slate-700"
            >
              Matricule employeur
            </label>
            <input
              id="d-matricule"
              value={matricule}
              onChange={(e) => setMatricule(e.target.value)}
              placeholder="EMP001"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="d-organisme"
              className="text-xs font-semibold text-slate-700"
            >
              Organisme
            </label>
            <input
              id="d-organisme"
              value={organisme}
              onChange={(e) => setOrganisme(e.target.value)}
              placeholder="Société Togolaise de Banques"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="d-periode"
              className="text-xs font-semibold text-slate-700"
            >
              Période attendue
            </label>
            <select
              id="d-periode"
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
              htmlFor="d-date"
              className="text-xs font-semibold text-slate-700"
            >
              Date de réception
            </label>
            <input
              id="d-date"
              type="date"
              value={dateRec}
              onChange={(e) => setDateRec(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
            <span className="text-[11px] text-slate-500">
              Laisser vide si la déclaration est manquante
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="d-statut"
              className="text-xs font-semibold text-slate-700"
            >
              Statut
            </label>
            <select
              id="d-statut"
              value={statut}
              onChange={(e) => setStatut(e.target.value as StatutDeclaration)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            >
              <option value="Reçue">Reçue</option>
              <option value="Tardive">Tardive</option>
              <option value="Manquante">Manquante</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="d-canal"
              className="text-xs font-semibold text-slate-700"
            >
              Canal de transmission
            </label>
            <select
              id="d-canal"
              value={canal}
              onChange={(e) => setCanal(e.target.value as CanalDeclaration)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            >
              <option value="Télédéclaration">Télédéclaration (portail)</option>
              <option value="Papier">Papier / support physique</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="d-montant"
              className="text-xs font-semibold text-slate-700"
            >
              Montant déclaré (FCFA)
            </label>
            <input
              id="d-montant"
              inputMode="numeric"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
              placeholder="2 500 000"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="d-obs"
              className="text-xs font-semibold text-slate-700"
            >
              Observation
            </label>
            <input
              id="d-obs"
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              placeholder="Conforme / à relancer"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
        </form>

        {formError && (
          <p className="mt-2.5 text-xs font-medium text-red-700">
            {formError}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAdd}
            className="rounded-lg bg-[#1b4a7a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143961] whitespace-nowrap shrink-0"
          >
            Ajouter la déclaration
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
            onClick={() => fileRef.current?.click()}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] whitespace-nowrap shrink-0"
          >
            Importer CSV
          </button>
          <button
            type="button"
            onClick={() => exportDeclarationsCSV(state)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] whitespace-nowrap shrink-0"
          >
            Exporter CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="hidden"
          />
          {importNote && (
            <span className="text-xs font-medium text-emerald-700">
              {importNote}
            </span>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Registre
          </h2>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filtrer par période"
              value={filterPeriode}
              onChange={(e) => setFilterPeriode(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1b4a7a] focus:outline-none"
            >
              <option value="">Toutes les périodes</option>
              {PERIODES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              aria-label="Filtrer par statut"
              value={filterStatut}
              onChange={(e) =>
                setFilterStatut(e.target.value as '' | StatutDeclaration)
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1b4a7a] focus:outline-none"
            >
              <option value="">Tous les statuts</option>
              <option value="Reçue">Reçues</option>
              <option value="Tardive">Tardives</option>
              <option value="Manquante">Manquantes</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#0b2545]">
                <th className="px-3 py-2.5">Matricule</th>
                <th className="px-3 py-2.5">Organisme</th>
                <th className="px-3 py-2.5">Période</th>
                <th className="px-3 py-2.5">Réception</th>
                <th className="px-3 py-2.5">Statut</th>
                <th className="px-3 py-2.5">Canal</th>
                <th className="px-3 py-2.5 text-right">Montant déclaré</th>
                <th className="px-3 py-2.5">Observation</th>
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
                    Aucune déclaration pour ces filtres.
                  </td>
                </tr>
              ) : (
                visibles.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2 font-mono text-slate-700">
                      {d.matricule}
                    </td>
                    <td className="min-w-[200px] px-3 py-2 font-medium text-[#132437]">
                      {d.organisme}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">{d.periode}</td>
                    <td className="px-3 py-2 tabular-nums whitespace-nowrap">
                      {fmtDate(d.dateRec)}
                    </td>
                    <td className="px-3 py-2">
                      <ToneBadge
                        tone={
                          d.statut === 'Reçue'
                            ? 'green'
                            : d.statut === 'Tardive'
                              ? 'amber'
                              : 'red'
                        }
                      >
                        {d.statut}
                      </ToneBadge>
                    </td>
                    <td className="px-3 py-2">{d.canal}</td>
                    <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                      {num(d.montant) ? fcfa(d.montant) : '—'}
                    </td>
                    <td className="max-w-[200px] px-3 py-2 text-slate-600">
                      {d.obs || '—'}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => onDelete(d.id)}
                        title="Supprimer"
                        aria-label={`Supprimer ${d.organisme} ${d.periode}`}
                        className="rounded-md border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-[#0b2545]">
                <td colSpan={6} className="px-3 py-2.5">
                  Total affiché
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                  {fcfa(montantAffiche)}
                </td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-stretch">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0b2545]">
              Déclarations manquantes
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {manquantes.length} ligne(s)
            </span>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[440px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#0b2545]">
                  <th className="px-3 py-2">Matricule</th>
                  <th className="px-3 py-2">Organisme</th>
                  <th className="px-3 py-2">Période</th>
                  <th className="px-3 py-2">Observation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {manquantes.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-5 text-center italic text-slate-500"
                    >
                      Aucune déclaration manquante.
                    </td>
                  </tr>
                ) : (
                  manquantes.map((d) => (
                    <tr key={d.id}>
                      <td className="px-3 py-2 font-mono">{d.matricule}</td>
                      <td className="px-3 py-2">{d.organisme}</td>
                      <td className="px-3 py-2">{d.periode}</td>
                      <td className="px-3 py-2 font-medium text-red-700">
                        {d.obs || 'À relancer'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#0b2545]">
              Retards constatés
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {tardives.length} ligne(s)
            </span>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[440px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#0b2545]">
                  <th className="px-3 py-2">Matricule</th>
                  <th className="px-3 py-2">Organisme</th>
                  <th className="px-3 py-2">Période</th>
                  <th className="px-3 py-2 text-right">Retard</th>
                  <th className="px-3 py-2">Réception</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tardives.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-3 py-5 text-center italic text-slate-500"
                    >
                      Aucun retard constaté.
                    </td>
                  </tr>
                ) : (
                  tardives.map((d) => {
                    const j = retardJours(d.periode, d.dateRec);
                    return (
                      <tr key={d.id}>
                        <td className="px-3 py-2 font-mono">{d.matricule}</td>
                        <td className="px-3 py-2">{d.organisme}</td>
                        <td className="px-3 py-2">{d.periode}</td>
                        <td className="px-3 py-2 text-right font-semibold text-amber-700 tabular-nums">
                          {j ? `${j} jours` : '—'}
                        </td>
                        <td className="px-3 py-2 tabular-nums">
                          {fmtDate(d.dateRec)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Taux de déclaration par organisme
          </h2>
          <span className="text-xs text-slate-500">
            NP02 par organisme et taux global
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#0b2545]">
                <th className="px-3 py-2.5">Matricule</th>
                <th className="px-3 py-2.5">Organisme</th>
                <th className="px-3 py-2.5 text-right">Attendues</th>
                <th className="px-3 py-2.5 text-right">Reçues</th>
                <th className="px-3 py-2.5 text-right">Tardives</th>
                <th className="px-3 py-2.5 text-right">Manquantes</th>
                <th className="px-3 py-2.5">Taux NP02</th>
                <th className="px-3 py-2.5">Télédéclaration (NP03)</th>
                <th className="px-3 py-2.5 text-right">Montant déclaré</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orgRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-3 py-5 text-center italic text-slate-500"
                  >
                    Registre vide.
                  </td>
                </tr>
              ) : (
                orgRows.map((o) => {
                  const taux = o.esp ? (o.rec / o.esp) * 100 : 0;
                  const telTaux = o.esp ? (o.tel / o.esp) * 100 : 0;
                  const tone =
                    taux >= 90 ? 'ok' : taux >= 80 ? 'warn' : 'bad';
                  return (
                    <tr key={o.matricule || o.organisme}>
                      <td className="px-3 py-2 font-mono">{o.matricule}</td>
                      <td className="min-w-[190px] px-3 py-2 font-medium text-[#132437]">
                        {o.organisme}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {o.esp}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {o.rec}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {o.tard}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {o.manq}
                      </td>
                      <td className="min-w-[140px] px-3 py-2">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={taux} tone={tone} />
                          <span className="shrink-0 tabular-nums">
                            {pct(taux)}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {pct(telTaux)}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                        {fcfa(o.montant)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
