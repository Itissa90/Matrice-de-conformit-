import React from 'react';
import { Flag } from 'lucide-react';
import type { AppState } from '../types/cipres';
import { exportGlobalCSV } from '../utils/cipresMath';

export function PrudencePanel({
  state,
  onPrint,
  onRequestReset,
}: {
  state: AppState;
  onPrint: () => void;
  onRequestReset: () => void;
}) {
  const points = [
    [
      '1. Statut réglementaire.',
      "Vérifier le statut officiel du référentiel (adoption, date d'entrée en vigueur, remplacements) avant de le présenter comme norme définitive.",
    ],
    [
      '2. Distinction des sources.',
      "Les indicateurs, définitions, formules, périodicités et normes proviennent du document étudié. Les services pilotes, outils de suivi, contrôles internes et actions correctives sont des propositions d'organisation de la CRT à valider par la Direction Générale.",
    ],
    [
      '3. Données de démonstration.',
      'Les organismes et les montants présents dans l’application sont des données fictives réalistes, en FCFA, destinées uniquement à la démonstration. Elles ne reflètent pas la situation réelle de la CRT.',
    ],
    [
      '4. Règles de calcul sensibles.',
      "Pour NP02, les déclarations attendues sont celles des employeurs actifs, non suspendus et non radiés en fin de période ; les déclarations de périodes antérieures régularisées au cours de l'exercice ne comptent pas comme déclarations attendues de l'exercice.",
    ],
    [
      '5. Admission en non-valeur.',
      "Il s'agit d'une opération comptable qui ne supprime pas la créance juridique ; NP05 ne doit pas être interprété comme une remise de dette.",
    ],
    [
      '6. Double mesure.',
      "NP03 et NP06 doivent être appréciés selon les deux formules prévues (A et B) ; la norme de 80 % et de 90 % respectivement s'applique à chacune des mesures.",
    ],
    [
      '7. Traçabilité.',
      "Tout chiffre présenté doit pouvoir être justifié par la piste d'audit du système d'information de la CRT (déclarations, émissions, encaissements, carrières).",
    ],
  ];

  const perimetre = [
    [
      'Périmètre couvert',
      '3 domaines prioritaires et 10 indicateurs : RP01, RP02, NP02, NP03, NP04, NP05, NP06, NP07, NP08, NP09.',
    ],
    [
      'Hors périmètre',
      'Les autres indicateurs du référentiel CIPRES, non traités dans ce premier lot de priorités.',
    ],
    [
      'Stockage',
      "Les données sont enregistrées localement dans le navigateur (localStorage). Il n'y a aucune connexion externe ni transfert de données.",
    ],
    [
      'Usage prévu',
      'Démonstration et pilotage interne. Ne se substitue pas aux états réglementaires ni à la comptabilité officielle.',
    ],
    [
      'Validation',
      'Toute publication externe requiert la validation de la Direction Générale et le rapprochement avec les états financiers certifiés.',
    ],
    [
      'Périodicité de revue',
      "Revue trimestrielle du tableau de bord et revue annuelle complète à la clôture de l'exercice.",
    ],
  ];

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <div className="text-xs font-semibold text-[#1b4a7a]">
          Avertissement méthodologique
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0b2545] text-balance">
          Note de prudence
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
          Avertissements devant accompagner toute présentation de cette matrice
          devant la Direction Générale, la CIPRES ou un tiers.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <Flag className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div>
          <strong>Version étudiée : « version projet » (V_1-1).</strong> Le
          document du référentiel CIPRES utilisé pour construire cette matrice
          est une version de projet (« L42 Indicateurs de gestion revu CIPRES
          V_1-1 »). Il ne constitue pas, en l&apos;état, un référentiel
          réglementaire définitif.
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-display text-base font-bold text-[#0b2545]">
          Points de vigilance
        </h2>
        <ul className="space-y-2 text-xs">
          {points.map(([titre, corps]) => (
            <li
              key={titre}
              className="rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-slate-700 leading-relaxed"
            >
              <strong className="text-[#0b2545]">{titre}</strong> {corps}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-display text-base font-bold text-[#0b2545]">
          Périmètre et limites de cette application
        </h2>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-2">
          {perimetre.map(([dt, dd]) => (
            <div key={dt} className="border-b border-slate-100 py-2">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {dt}
              </dt>
              <dd className="mt-0.5 text-xs text-slate-800">{dd}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-2 font-display text-base font-bold text-[#0b2545]">
          Gestion des données de démonstration
        </h2>
        <p className="text-xs text-slate-600">
          Les modifications sont enregistrées automatiquement dans le
          navigateur. Vous pouvez restaurer le jeu de démonstration complet à
          tout moment.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportGlobalCSV(state)}
            className="rounded-lg bg-[#1b4a7a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143961] whitespace-nowrap shrink-0"
          >
            Exporter toutes les saisies (CSV)
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0b2545] hover:border-[#1b4a7a] whitespace-nowrap shrink-0"
          >
            Version imprimable
          </button>
          <button
            type="button"
            onClick={onRequestReset}
            className="rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap shrink-0"
          >
            Restaurer les données de démonstration
          </button>
        </div>
      </section>
    </div>
  );
}
