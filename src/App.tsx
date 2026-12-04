import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ClipboardList,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  Printer,
  RotateCcw,
  Scale,
  ShieldAlert,
  Table2,
  Users,
} from 'lucide-react';
import { STORE_KEY, createDemoState } from './data/referentiel';
import type {
  ActionCorrective,
  AppState,
  BalanceLigne,
  CompteIndividuel,
  Declaration,
  IndicateurCode,
  PanelKey,
  StatutAction,
} from './types/cipres';
import { exportGlobalCSV } from './utils/cipresMath';
import { ActionsPanel } from './components/ActionsPanel';
import { BalancePanel } from './components/BalancePanel';
import { ComptesPanel } from './components/ComptesPanel';
import { DashboardPanel } from './components/DashboardPanel';
import { FichesPanel } from './components/FichesPanel';
import { MatricePanel } from './components/MatricePanel';
import { PrudencePanel } from './components/PrudencePanel';
import { DeclarationsPanel } from './components/DeclarationsPanel';
import { ConfirmModal } from './components/SharedUI';

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (
        parsed &&
        Array.isArray(parsed.declarations) &&
        Array.isArray(parsed.balance) &&
        Array.isArray(parsed.comptes) &&
        Array.isArray(parsed.actions)
      ) {
        return {
          declarations: parsed.declarations,
          balance: parsed.balance,
          comptes: parsed.comptes,
          actions: parsed.actions,
          fiches: parsed.fiches || {},
        };
      }
    }
  } catch {
    /* stockage indisponible */
  }
  return createDemoState();
}

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{ key: PanelKey; label: string; Icon: React.ElementType }>;
}> = [
  {
    label: 'Pilotage',
    items: [
      { key: 'dashboard', label: 'Tableau de bord', Icon: LayoutDashboard },
      { key: 'matrice', label: 'Matrice de référence', Icon: Table2 },
      { key: 'fiches', label: 'Fiches indicateurs', Icon: FileSpreadsheet },
    ],
  },
  {
    label: 'Modules opérationnels',
    items: [
      {
        key: 'declarations',
        label: 'Registre des déclarations',
        Icon: ClipboardList,
      },
      { key: 'balance', label: 'Balance de recouvrement', Icon: Scale },
      { key: 'comptes', label: 'Comptes individuels', Icon: Users },
      { key: 'actions', label: 'Actions correctives', Icon: AlertCircle },
    ],
  },
  {
    label: 'Référence',
    items: [
      { key: 'prudence', label: 'Note de prudence', Icon: ShieldAlert },
    ],
  },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [activePanel, setActivePanel] = useState<PanelKey>('dashboard');
  const [selectedFiche, setSelectedFiche] = useState<IndicateurCode>('RP01');
  const [preselectedActionInd, setPreselectedActionInd] =
    useState<IndicateurCode | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* stockage indisponible */
    }
  }, [state]);

  const navigateTo = (panel: PanelKey) => {
    setActivePanel(panel);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openFiche = (code: IndicateurCode) => {
    setSelectedFiche(code);
    navigateTo('fiches');
  };

  const handleSaveFiche = (code: IndicateurCode, numVal: number, denVal: number) => {
    setState((prev) => ({
      ...prev,
      fiches: {
        ...prev.fiches,
        [code]: { num: numVal, den: denVal },
      },
    }));
  };

  const handleClearFiche = (code: IndicateurCode) => {
    setState((prev) => {
      const nextFiches = { ...prev.fiches };
      delete nextFiches[code];
      return { ...prev, fiches: nextFiches };
    });
  };

  const handleAddDeclaration = (item: Declaration) => {
    setState((prev) => ({
      ...prev,
      declarations: [item, ...prev.declarations],
    }));
  };

  const handleDeleteDeclaration = (id: string) => {
    setState((prev) => ({
      ...prev,
      declarations: prev.declarations.filter((d) => d.id !== id),
    }));
  };

  const handleImportDeclarations = (items: Declaration[]) => {
    if (!items.length) return;
    setState((prev) => ({
      ...prev,
      declarations: [...items, ...prev.declarations],
    }));
  };

  const handleAddBalance = (item: BalanceLigne) => {
    setState((prev) => ({
      ...prev,
      balance: [item, ...prev.balance],
    }));
  };

  const handleDeleteBalance = (id: string) => {
    setState((prev) => ({
      ...prev,
      balance: prev.balance.filter((b) => b.id !== id),
    }));
  };

  const handleAddCompte = (item: CompteIndividuel) => {
    setState((prev) => ({
      ...prev,
      comptes: [item, ...prev.comptes],
    }));
  };

  const handleDeleteCompte = (id: string) => {
    setState((prev) => ({
      ...prev,
      comptes: prev.comptes.filter((c) => c.id !== id),
    }));
  };

  const handleAddAction = (item: ActionCorrective) => {
    setState((prev) => ({
      ...prev,
      actions: [item, ...prev.actions],
    }));
  };

  const handleSuggestActions = (items: ActionCorrective[]) => {
    setState((prev) => ({
      ...prev,
      actions: [...prev.actions, ...items],
    }));
  };

  const handleUpdateActionStatut = (id: string, statut: StatutAction) => {
    setState((prev) => ({
      ...prev,
      actions: prev.actions.map((a) => (a.id === id ? { ...a, statut } : a)),
    }));
  };

  const handleDeleteAction = (id: string) => {
    setState((prev) => ({
      ...prev,
      actions: prev.actions.filter((a) => a.id !== id),
    }));
  };

  const handleConfirmReset = () => {
    const fresh = createDemoState();
    setState(fresh);
    setResetModalOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb] text-[#132437]">
      <header className="no-print sticky top-0 z-40 border-b border-[#12345f] bg-[#0b2545] text-white shadow-sm">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 py-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white font-display text-xs font-extrabold tracking-wide text-[#0b2545]">
              CRT
            </div>
            <div className="truncate font-display text-sm font-bold tracking-tight sm:text-base whitespace-nowrap">
              Matrice de conformité CIPRES
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => exportGlobalCSV(state)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Exporter CSV global</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-transparent px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimer / PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-transparent px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Réinitialiser démo</span>
            </button>
          </div>
        </div>
      </header>

      <div className="print-shell mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-5 px-4 py-5 lg:flex-row lg:items-start lg:px-5">
        <aside className="no-print w-full shrink-0 rounded-xl border border-slate-200 bg-white p-2.5 lg:sticky lg:top-[68px] lg:w-[242px]">
          <nav
            aria-label="Navigation principale"
            className="flex gap-1.5 overflow-x-auto lg:flex-col lg:gap-0.5"
          >
            {NAV_GROUPS.map((group) => (
              <div
                key={group.label}
                className="flex shrink-0 items-center gap-1.5 lg:block"
              >
                <div className="hidden px-2.5 pt-2.5 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-400 first:pt-1 lg:block">
                  {group.label}
                </div>
                {group.items.map(({ key, label, Icon }) => {
                  const active = activePanel === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => navigateTo(key)}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition whitespace-nowrap shrink-0 lg:w-full ${
                        active
                          ? 'bg-[#0b2545] text-white'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-[#0b2545]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-emerald-300' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 pb-10">
          {activePanel === 'dashboard' && (
            <DashboardPanel
              state={state}
              onOpenFiche={openFiche}
              onNavigate={navigateTo}
            />
          )}
          {activePanel === 'matrice' && (
            <MatricePanel state={state} onOpenFiche={openFiche} />
          )}
          {activePanel === 'fiches' && (
            <FichesPanel
              state={state}
              selectedCode={selectedFiche}
              onSelectCode={setSelectedFiche}
              onSaveFiche={handleSaveFiche}
              onClearFiche={handleClearFiche}
              onNewAction={(code, panel) => {
                setPreselectedActionInd(code);
                navigateTo(panel);
              }}
            />
          )}
          {activePanel === 'declarations' && (
            <DeclarationsPanel
              state={state}
              onAdd={handleAddDeclaration}
              onDelete={handleDeleteDeclaration}
              onImport={handleImportDeclarations}
            />
          )}
          {activePanel === 'balance' && (
            <BalancePanel
              state={state}
              onAdd={handleAddBalance}
              onDelete={handleDeleteBalance}
              onOpenFiche={openFiche}
            />
          )}
          {activePanel === 'comptes' && (
            <ComptesPanel
              state={state}
              onAdd={handleAddCompte}
              onDelete={handleDeleteCompte}
            />
          )}
          {activePanel === 'actions' && (
            <ActionsPanel
              state={state}
              preselectedIndicateur={preselectedActionInd}
              onAdd={handleAddAction}
              onSuggest={handleSuggestActions}
              onUpdateStatut={handleUpdateActionStatut}
              onDelete={handleDeleteAction}
            />
          )}
          {activePanel === 'prudence' && (
            <PrudencePanel
              state={state}
              onPrint={() => window.print()}
              onRequestReset={() => setResetModalOpen(true)}
            />
          )}
        </main>
      </div>

      <footer className="no-print bg-[#0b2545] px-5 py-7 text-slate-300">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-lg">
              <div className="mb-2 flex items-center gap-2.5">
                <div className="grid h-7 w-7 place-items-center rounded-md bg-white font-display text-[11px] font-extrabold text-[#0b2545]">
                  CRT
                </div>
                <strong className="font-display text-sm font-bold text-white">
                  Matrice de conformité CIPRES
                </strong>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Outil de pilotage interne de la Caisse de Retraites du Togo :
                domaines du recouvrement des cotisations, du suivi des
                déclarations et de l&apos;alimentation des comptes individuels
                des assurés.
              </p>
            </div>

            <div className="text-xs leading-relaxed">
              <div className="mb-1 text-[10.5px] font-bold uppercase tracking-wider text-sky-300">
                Destinataires
              </div>
              Direction Générale · Recouvrement · Comptabilité
              <br />
              Carrières · DSI · Contrôle interne
            </div>

            <div className="text-xs leading-relaxed">
              <div className="mb-1 text-[10.5px] font-bold uppercase tracking-wider text-sky-300">
                Référentiel
              </div>
              CIPRES – Indicateurs de gestion
              <br />
              Version étudiée :{' '}
              <strong className="text-amber-300">
                « version projet » V_1-1
              </strong>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-between gap-3 border-t border-white/15 pt-3.5 text-[11.5px] text-slate-400">
            <span>
              Données de démonstration en FCFA · stockage local dans le
              navigateur · sans connexion externe
            </span>
            <span>Usage interne – validation de la Direction Générale requise</span>
          </div>
        </div>
      </footer>

      <ConfirmModal
        open={resetModalOpen}
        title="Restaurer les données de démonstration"
        message="Voulez-vous restaurer le jeu de données de démonstration ? Les saisies et modifications actuelles seront remplacées."
        confirmLabel="Restaurer la démo"
        cancelLabel="Annuler"
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  );
}
