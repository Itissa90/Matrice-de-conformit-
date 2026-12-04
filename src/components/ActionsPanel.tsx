import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  ACTIONS_PROPOSEES,
  INDICATEURS,
  SERVICES_LIST,
  getIndicateur,
  uid,
} from '../data/referentiel';
import type {
  ActionCorrective,
  AppState,
  IndicateurCode,
  PrioriteAction,
  StatutAction,
} from '../types/cipres';
import {
  computeAllStatuses,
  exportActionsCSV,
  fmtDate,
  todayISO,
} from '../utils/cipresMath';
import { KpiCard, ToneBadge } from './SharedUI';

export function ActionsPanel({
  state,
  preselectedIndicateur,
  onAdd,
  onSuggest,
  onUpdateStatut,
  onDelete,
}: {
  state: AppState;
  preselectedIndicateur: IndicateurCode | null;
  onAdd: (item: ActionCorrective) => void;
  onSuggest: (items: ActionCorrective[]) => void;
  onUpdateStatut: (id: string, statut: StatutAction) => void;
  onDelete: (id: string) => void;
}) {
  const [code, setCode] = useState('');
  const [indicateur, setIndicateur] = useState<IndicateurCode>(
    preselectedIndicateur || 'RP01',
  );
  const [service, setService] = useState(SERVICES_LIST[0]);
  const [echeance, setEcheance] = useState('');
  const [priorite, setPriorite] = useState<PrioriteAction>('Haute');
  const [statut, setStatut] = useState<StatutAction>('À initier');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [suggestNote, setSuggestNote] = useState<string | null>(null);

  const [filterPriorite, setFilterPriorite] = useState<'' | PrioriteAction>('');
  const [filterStatut, setFilterStatut] = useState<'' | StatutAction>('');

  useEffect(() => {
    if (preselectedIndicateur) {
      setIndicateur(preselectedIndicateur);
    }
  }, [preselectedIndicateur]);

  const a = state.actions || [];
  const today = todayISO();
  let haute = 0;
  let encours = 0;
  let fini = 0;
  let retard = 0;
  for (const x of a) {
    if (x.priorite === 'Haute') haute++;
    if (x.statut === 'En cours') encours++;
    if (x.statut === 'Terminée') fini++;
    if (x.echeance && x.echeance < today && x.statut !== 'Terminée') retard++;
  }

  const visibles = a.filter(
    (x) =>
      (!filterPriorite || x.priorite === filterPriorite) &&
      (!filterStatut || x.statut === filterStatut),
  );

  const handleAdd = () => {
    const c = code.trim();
    const d = description.trim();
    if (!c || !d || !echeance) {
      setFormError('Code, description et échéance sont obligatoires.');
      return;
    }
    setFormError(null);
    setSuggestNote(null);
    onAdd({
      id: uid(),
      code: c,
      indicateur,
      service,
      echeance,
      priorite,
      statut,
      description: d,
    });
    setCode('');
    setDescription('');
  };

  const handleSuggest = () => {
    const st = computeAllStatuses(state);
    const existCodes = new Set(a.map((x) => x.indicateur));
    const ordre: IndicateurCode[] = [
      'RP01',
      'RP02',
      'NP04',
      'NP05',
      'NP07',
      'NP08',
      'NP09',
      'NP02',
      'NP03',
      'NP06',
    ];
    const added: ActionCorrective[] = [];
    for (const indCode of ordre) {
      const s = st[indCode];
      if (s.statut !== 'non' && s.statut !== 'partiel') continue;
      if (existCodes.has(indCode)) continue;
      const prop = (ACTIONS_PROPOSEES[indCode] || [])[0];
      if (!prop) continue;
      const indObj = getIndicateur(indCode);
      const dt = new Date();
      dt.setMonth(dt.getMonth() + 3);
      added.push({
        id: uid(),
        code: `AC-${String(a.length + added.length + 1).padStart(3, '0')}`,
        indicateur: indCode,
        description: prop,
        service: indObj ? indObj.pilote : 'Direction du Recouvrement',
        echeance: dt.toISOString().slice(0, 10),
        priorite: s.statut === 'non' ? 'Haute' : 'Moyenne',
        statut: 'À initier',
      });
    }
    if (!added.length) {
      setSuggestNote(
        'Aucune nouvelle action à proposer : toutes les non-conformités sont déjà couvertes.',
      );
      return;
    }
    setSuggestNote(`${added.length} action(s) proposée(s) ajoutée(s).`);
    onSuggest(added);
  };

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <div className="text-xs font-semibold text-[#1b4a7a]">
          Plan d&apos;amélioration
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0b2545] text-balance">
          Actions correctives
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
          Suivi des actions de remédiation : code, indicateur concerné,
          description, service responsable, échéance, statut et priorité. Les
          actions sont proposées automatiquement à partir des indicateurs non
          conformes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Actions inscrites"
          value={String(a.length)}
          note="Plan d'amélioration"
        />
        <KpiCard
          label="Priorité haute"
          value={String(haute)}
          note="Traitement prioritaire"
          valueClass="text-red-700"
        />
        <KpiCard
          label="En cours"
          value={String(encours)}
          note="Suivi actif"
          valueClass="text-amber-700"
        />
        <KpiCard
          label="Terminées"
          value={String(fini)}
          note="Clôturées"
          valueClass="text-emerald-700"
        />
        <KpiCard
          label="Échéance dépassée"
          value={String(retard)}
          note="Nécessitent un arbitrage"
          valueClass={retard ? 'text-red-700' : 'text-slate-500'}
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Ajouter une action corrective
          </h2>
          <span className="text-xs text-slate-500">
            Les champs marqués * sont obligatoires
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAdd();
          }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div className="flex flex-col gap-1">
            <label
              htmlFor="a-code"
              className="text-xs font-semibold text-slate-700"
            >
              Code *
            </label>
            <input
              id="a-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="AC-001"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="a-indicateur"
              className="text-xs font-semibold text-slate-700"
            >
              Indicateur concerné *
            </label>
            <select
              id="a-indicateur"
              value={indicateur}
              onChange={(e) =>
                setIndicateur(e.target.value as IndicateurCode)
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            >
              {INDICATEURS.map((i) => (
                <option key={i.code} value={i.code}>
                  {i.code} — {i.nom}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="a-service"
              className="text-xs font-semibold text-slate-700"
            >
              Service responsable *
            </label>
            <select
              id="a-service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            >
              {SERVICES_LIST.map((srv) => (
                <option key={srv} value={srv}>
                  {srv}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="a-echeance"
              className="text-xs font-semibold text-slate-700"
            >
              Échéance *
            </label>
            <input
              id="a-echeance"
              type="date"
              value={echeance}
              onChange={(e) => setEcheance(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="a-priorite"
              className="text-xs font-semibold text-slate-700"
            >
              Priorité *
            </label>
            <select
              id="a-priorite"
              value={priorite}
              onChange={(e) => setPriorite(e.target.value as PrioriteAction)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            >
              <option value="Haute">Haute</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Basse">Basse</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="a-statut"
              className="text-xs font-semibold text-slate-700"
            >
              Statut *
            </label>
            <select
              id="a-statut"
              value={statut}
              onChange={(e) => setStatut(e.target.value as StatutAction)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            >
              <option value="À initier">À initier</option>
              <option value="En cours">En cours</option>
              <option value="Terminée">Terminée</option>
              <option value="Bloquée">Bloquée</option>
            </select>
          </div>
          <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-3">
            <label
              htmlFor="a-description"
              className="text-xs font-semibold text-slate-700"
            >
              Description *
            </label>
            <textarea
              id="a-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrire l'action, le résultat attendu et les services impliqués"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#1b4a7a] focus:outline-none"
            />
          </div>
        </form>

        {formError && (
          <p className="mt-2.5 text-xs font-medium text-red-700">
            {formError}
          </p>
        )}
        {suggestNote && (
          <p className="mt-2.5 text-xs font-medium text-[#1b4a7a]">
            {suggestNote}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleAdd}
            className="rounded-lg bg-[#1b4a7a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143961] whitespace-nowrap shrink-0"
          >
            Ajouter l&apos;action
          </button>
          <button
            type="button"
            onClick={handleSuggest}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] whitespace-nowrap shrink-0"
          >
            Proposer des actions selon les non-conformités
          </button>
          <button
            type="button"
            onClick={() => exportActionsCSV(state)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] whitespace-nowrap shrink-0"
          >
            Exporter CSV
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#0b2545]">
            Plan d&apos;action
          </h2>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filtrer par priorité"
              value={filterPriorite}
              onChange={(e) =>
                setFilterPriorite(e.target.value as '' | PrioriteAction)
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1b4a7a] focus:outline-none"
            >
              <option value="">Toutes les priorités</option>
              <option value="Haute">Haute</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Basse">Basse</option>
            </select>
            <select
              aria-label="Filtrer par statut"
              value={filterStatut}
              onChange={(e) =>
                setFilterStatut(e.target.value as '' | StatutAction)
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1b4a7a] focus:outline-none"
            >
              <option value="">Tous les statuts</option>
              <option value="À initier">À initier</option>
              <option value="En cours">En cours</option>
              <option value="Terminée">Terminée</option>
              <option value="Bloquée">Bloquée</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[920px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-[#0b2545]">
                <th className="px-3 py-2.5">Code</th>
                <th className="px-3 py-2.5">Indicateur</th>
                <th className="px-3 py-2.5">Description</th>
                <th className="px-3 py-2.5">Service responsable</th>
                <th className="px-3 py-2.5">Échéance</th>
                <th className="px-3 py-2.5">Priorité</th>
                <th className="px-3 py-2.5">Statut</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibles.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-6 text-center italic text-slate-500"
                  >
                    Aucune action pour ces filtres.
                  </td>
                </tr>
              ) : (
                visibles.map((x) => {
                  const isLate = Boolean(
                    x.echeance &&
                      x.echeance < today &&
                      x.statut !== 'Terminée',
                  );
                  const tone =
                    x.priorite === 'Haute'
                      ? 'red'
                      : x.priorite === 'Moyenne'
                        ? 'amber'
                        : 'slate';
                  return (
                    <tr key={x.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2 font-mono font-semibold text-[#1b4a7a] whitespace-nowrap">
                        {x.code}
                      </td>
                      <td className="px-3 py-2">
                        <ToneBadge tone="slate">
                          <span className="font-mono">{x.indicateur}</span>
                        </ToneBadge>
                      </td>
                      <td className="min-w-[260px] px-3 py-2 text-slate-800">
                        {x.description}
                      </td>
                      <td className="px-3 py-2 text-slate-700">{x.service}</td>
                      <td
                        className={`px-3 py-2 tabular-nums whitespace-nowrap ${
                          isLate ? 'font-bold text-red-700' : 'text-slate-700'
                        }`}
                      >
                        {fmtDate(x.echeance)}
                      </td>
                      <td className="px-3 py-2">
                        <ToneBadge tone={tone}>{x.priorite}</ToneBadge>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          aria-label={`Statut de ${x.code}`}
                          value={x.statut}
                          onChange={(e) =>
                            onUpdateStatut(
                              x.id,
                              e.target.value as StatutAction,
                            )
                          }
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 focus:border-[#1b4a7a] focus:outline-none"
                        >
                          <option value="À initier">À initier</option>
                          <option value="En cours">En cours</option>
                          <option value="Terminée">Terminée</option>
                          <option value="Bloquée">Bloquée</option>
                        </select>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDelete(x.id)}
                          title="Supprimer"
                          aria-label={`Supprimer ${x.code}`}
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
          </table>
        </div>
      </section>
    </div>
  );
}
