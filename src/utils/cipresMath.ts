import {
  DOMAINES,
  ECHEANCES,
  INDICATEURS,
  getIndicateur,
  uid,
} from '../data/referentiel';
import type {
  AppState,
  BalanceLigne,
  CanalDeclaration,
  Declaration,
  EvaluationResult,
  Indicateur,
  IndicateurCode,
  StatutConformite,
  StatutDeclaration,
} from '../types/cipres';

export const STATUT_LABELS: Record<StatutConformite, string> = {
  conforme: 'Conforme',
  partiel: 'Partiellement conforme',
  non: 'Non conforme',
  none: 'Non évalué',
};

export function num(v: unknown): number {
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  const s = String(v)
    .replace(/\s|\u00a0/g, '')
    .replace(/FCFA/gi, '')
    .replace(/%/g, '')
    .replace(/,/g, '.');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

export function fmt(v: unknown, dec = 0): string {
  const n = num(v);
  return n.toLocaleString('fr-FR', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
}

export function fcfa(v: unknown): string {
  return `${fmt(v, 0)} FCFA`;
}

export function pct(v: number | null | undefined, dec = 1): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  return `${fmt(v, dec)} %`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const p = String(iso).split('-');
  if (p.length !== 3) return String(iso);
  return `${p[2]}/${p[1]}/${p[0]}`;
}

export function normeLabel(ind: Indicateur): string {
  if (ind.norme === null) return 'Pas de norme définie';
  return `${ind.sens === 'min' ? '≥' : '≤'} ${ind.norme} %`;
}

export function retardJours(
  periode: string,
  dateRec: string | null | undefined,
): number {
  const lim = ECHEANCES[periode];
  if (!lim || !dateRec) return 0;
  const a = new Date(`${lim}T00:00:00`);
  const b = new Date(`${dateRec}T00:00:00`);
  const d = Math.round((b.getTime() - a.getTime()) / 86400000);
  return d > 0 ? d : 0;
}

export function evaluer(
  code: IndicateurCode,
  valeur: number | null,
): EvaluationResult {
  const i = getIndicateur(code);
  if (valeur === null || !Number.isFinite(valeur)) {
    return { valeur: null, statut: 'none', norme: i ? i.norme : null };
  }
  if (!i || i.norme === null) {
    return { valeur, statut: 'none', norme: null };
  }
  if (i.sens === 'min') {
    const ok = valeur >= i.norme;
    const proximite = valeur >= i.norme * 0.9;
    return {
      valeur,
      statut: ok ? 'conforme' : proximite ? 'partiel' : 'non',
      ecart: valeur - i.norme,
      norme: i.norme,
    };
  }
  const ok = valeur <= i.norme;
  const proximite = valeur <= i.norme * 1.5;
  return {
    valeur,
    statut: ok ? 'conforme' : proximite ? 'partiel' : 'non',
    ecart: valeur - i.norme,
    norme: i.norme,
  };
}

export function declStats(state: AppState) {
  const d = state.declarations || [];
  const attendues = d.length;
  let recues = 0;
  let tardives = 0;
  let manquantes = 0;
  let montant = 0;
  let teledecl = 0;
  for (const x of d) {
    if (x.statut === 'Reçue') recues++;
    else if (x.statut === 'Tardive') {
      tardives++;
      recues++;
    } else {
      manquantes++;
    }
    montant += num(x.montant);
    if (x.canal === 'Télédéclaration') teledecl++;
  }
  const np02 = attendues ? (recues / attendues) * 100 : null;
  const np03A = attendues ? (teledecl / attendues) * 100 : null;
  const np03B = recues ? (teledecl / recues) * 100 : attendues ? 0 : null;
  return {
    attendues,
    recues,
    tardives,
    manquantes,
    montant,
    teledecl,
    np02,
    np03A,
    np03B,
  };
}

export function arecouvrerDe(x: BalanceLigne): number {
  const v =
    num(x.arrieres) +
    num(x.declarees) +
    num(x.redressements) -
    num(x.remises) -
    num(x.nonvaleur);
  return v > 0 ? v : 0;
}

export function balStats(state: AppState) {
  const b = state.balance || [];
  const t = {
    declarees: 0,
    encaissees: 0,
    restant: 0,
    arrieres: 0,
    redressements: 0,
    remises: 0,
    nonvaleur: 0,
    encaisseesPeriode: 0,
    arecouvrer: 0,
  };
  for (const x of b) {
    t.declarees += num(x.declarees);
    t.encaissees += num(x.encaissees);
    t.restant += num(x.restant);
    t.arrieres += num(x.arrieres);
    t.redressements += num(x.redressements);
    t.remises += num(x.remises);
    t.nonvaleur += num(x.nonvaleur);
    t.encaisseesPeriode += num(x.encaisseesPeriode);
    t.arecouvrer += arecouvrerDe(x);
  }
  const rp01 = t.declarees ? (t.encaissees / t.declarees) * 100 : null;
  const rp02 = t.arecouvrer ? (t.encaisseesPeriode / t.arecouvrer) * 100 : null;
  return { ...t, rp01, rp02 };
}

export function cptStats(state: AppState) {
  const c = state.comptes || [];
  const total = c.length;
  let alim = 0;
  let decAbsente = 0;
  let nonPayee = 0;
  let nonIntegree = 0;
  let declares = 0;
  for (const x of c) {
    if (x.alimente === 'Oui') alim++;
    if (x.anomalie === 'Déclaration absente') decAbsente++;
    else if (x.anomalie === 'Déclaration non payée') nonPayee++;
    else if (x.anomalie === 'Donnée non intégrée') nonIntegree++;
    if (num(x.salaire) > 0) declares++;
  }
  return {
    total,
    alim,
    decAbsente,
    nonPayee,
    nonIntegree,
    declares,
    np06A: total ? (alim / total) * 100 : null,
    np06B: declares ? (alim / declares) * 100 : null,
  };
}

export function ficheValeur(
  state: AppState,
  code: IndicateurCode,
): number | null {
  if (code === 'RP01') return balStats(state).rp01;
  if (code === 'RP02') return balStats(state).rp02;
  if (code === 'NP02') return declStats(state).np02;
  if (code === 'NP03') return declStats(state).np03A;
  if (code === 'NP06') return cptStats(state).np06A;
  const f = (state.fiches || {})[code];
  if (!f) return null;
  const den = num(f.den);
  if (!den) return null;
  return (num(f.num) / den) * 100;
}

export function computeAllStatuses(
  state: AppState,
): Record<IndicateurCode, EvaluationResult> {
  const out = {} as Record<IndicateurCode, EvaluationResult>;
  for (const i of INDICATEURS) {
    out[i.code] = evaluer(i.code, ficheValeur(state, i.code));
  }
  return out;
}

/* ============ CSV HELPERS ============ */

function csvCell(v: unknown): string {
  const s = String(v === null || v === undefined ? '' : v);
  return `"${s.replace(/"/g, '""')}"`;
}

function toCSV(rows: Array<Array<unknown>>): string {
  return rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
}

function downloadCSV(nom: string, contenu: string): void {
  const blob = new Blob(['\ufeff' + contenu], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export function exportDeclarationsCSV(state: AppState): void {
  const rows: Array<Array<unknown>> = [
    [
      'Matricule',
      'Organisme',
      'Période attendue',
      'Date de réception',
      'Statut',
      'Canal',
      'Montant déclaré (FCFA)',
      'Retard (jours)',
      'Observation',
    ],
  ];
  for (const d of state.declarations || []) {
    rows.push([
      d.matricule,
      d.organisme,
      d.periode,
      d.dateRec || '',
      d.statut,
      d.canal,
      num(d.montant),
      d.statut === 'Tardive' ? retardJours(d.periode, d.dateRec) : 0,
      d.obs || '',
    ]);
  }
  downloadCSV(`registre_declarations_${todayISO()}.csv`, toCSV(rows));
}

export function exportBalanceCSV(state: AppState): void {
  const rows: Array<Array<unknown>> = [
    [
      'Organisme',
      'Période',
      'Déclarées (FCFA)',
      'Encaissées (FCFA)',
      'Restant dû (FCFA)',
      'Arriérés (FCFA)',
      'Redressements (FCFA)',
      'Remises (FCFA)',
      'Non-valeurs (FCFA)',
      'À recouvrer (FCFA)',
      'Encaissé période (FCFA)',
      'RP01 %',
      'RP02 %',
    ],
  ];
  for (const b of state.balance || []) {
    const r1 = num(b.declarees)
      ? (num(b.encaissees) / num(b.declarees)) * 100
      : null;
    const aRec = arecouvrerDe(b);
    const r2 = aRec ? (num(b.encaisseesPeriode) / aRec) * 100 : null;
    rows.push([
      b.organisme,
      b.periode,
      num(b.declarees),
      num(b.encaissees),
      num(b.restant),
      num(b.arrieres),
      num(b.redressements),
      num(b.remises),
      num(b.nonvaleur),
      aRec,
      num(b.encaisseesPeriode),
      r1 === null ? '' : fmt(r1, 2),
      r2 === null ? '' : fmt(r2, 2),
    ]);
  }
  downloadCSV(`balance_recouvrement_${todayISO()}.csv`, toCSV(rows));
}

export function exportComptesCSV(state: AppState): void {
  const rows: Array<Array<unknown>> = [
    [
      'Matricule',
      'Assuré',
      'Organisme',
      'Période',
      'Salaire déclaré (FCFA)',
      'Cotisation payée (FCFA)',
      'Compte alimenté',
      'Anomalie',
    ],
  ];
  for (const c of state.comptes || []) {
    rows.push([
      c.matricule,
      c.nom,
      c.organisme,
      c.periode,
      num(c.salaire),
      num(c.cotisation),
      c.alimente,
      c.anomalie,
    ]);
  }
  const s = cptStats(state);
  rows.push([]);
  rows.push([
    'Taux NP06 (formule A)',
    s.np06A === null ? '' : `${fmt(s.np06A, 2)} %`,
  ]);
  rows.push([
    'Taux NP06 (formule B)',
    s.np06B === null ? '' : `${fmt(s.np06B, 2)} %`,
  ]);
  downloadCSV(`comptes_individuels_${todayISO()}.csv`, toCSV(rows));
}

export function exportActionsCSV(state: AppState): void {
  const rows: Array<Array<unknown>> = [
    [
      'Code',
      'Indicateur',
      'Description',
      'Service responsable',
      'Échéance',
      'Priorité',
      'Statut',
    ],
  ];
  for (const a of state.actions || []) {
    rows.push([
      a.code,
      a.indicateur,
      a.description,
      a.service,
      a.echeance,
      a.priorite,
      a.statut,
    ]);
  }
  downloadCSV(`actions_correctives_${todayISO()}.csv`, toCSV(rows));
}

export function exportGlobalCSV(state: AppState): void {
  const st = computeAllStatuses(state);
  const stamp = todayISO();
  const rows: Array<Array<unknown>> = [];
  rows.push([
    'MATRICE DE CONFORMITÉ CIPRES – CAISSE DE RETRAITES DU TOGO (CRT)',
  ]);
  rows.push(["Date d'exportation", stamp]);
  rows.push([
    'Avertissement',
    'Référentiel CIPRES en « version projet » V_1-1 – statut réglementaire à vérifier',
  ]);
  rows.push(['Données', 'Jeu de démonstration (FCFA) – usage interne']);
  rows.push([]);
  rows.push(['=== TABLEAU DE BORD ===']);
  rows.push([
    'Code',
    'Indicateur',
    'Domaine',
    'Norme CIPRES',
    'Valeur calculée (%)',
    'État',
    'Service pilote',
  ]);
  for (const i of INDICATEURS) {
    const s = st[i.code];
    rows.push([
      i.code,
      i.nom,
      DOMAINES[i.domaine].titre,
      normeLabel(i),
      s.valeur === null ? '' : fmt(s.valeur, 2),
      STATUT_LABELS[s.statut],
      i.pilote,
    ]);
  }
  rows.push([]);
  rows.push(['=== BALANCE DE RECOUVREMENT ===']);
  rows.push([
    'Organisme',
    'Période',
    'Déclarées',
    'Encaissées',
    'Restant dû',
    'Arriérés',
    'Redressements',
    'Remises',
    'Non-valeurs',
    'Encaissé période',
    'RP01 %',
    'RP02 %',
  ]);
  for (const b of state.balance || []) {
    const r1 = num(b.declarees)
      ? (num(b.encaissees) / num(b.declarees)) * 100
      : null;
    const aRec = arecouvrerDe(b);
    const r2 = aRec ? (num(b.encaisseesPeriode) / aRec) * 100 : null;
    rows.push([
      b.organisme,
      b.periode,
      num(b.declarees),
      num(b.encaissees),
      num(b.restant),
      num(b.arrieres),
      num(b.redressements),
      num(b.remises),
      num(b.nonvaleur),
      num(b.encaisseesPeriode),
      r1 === null ? '' : fmt(r1, 2),
      r2 === null ? '' : fmt(r2, 2),
    ]);
  }
  rows.push([]);
  rows.push(['=== REGISTRE DES DÉCLARATIONS ===']);
  rows.push([
    'Matricule',
    'Organisme',
    'Période',
    'Réception',
    'Statut',
    'Canal',
    'Montant déclaré',
  ]);
  for (const d of state.declarations || []) {
    rows.push([
      d.matricule,
      d.organisme,
      d.periode,
      d.dateRec || '',
      d.statut,
      d.canal,
      num(d.montant),
    ]);
  }
  const ds = declStats(state);
  rows.push([
    'Taux NP02 global',
    ds.np02 === null ? '' : `${fmt(ds.np02, 2)} %`,
  ]);
  rows.push([
    'Taux NP03 (formule A)',
    ds.np03A === null ? '' : `${fmt(ds.np03A, 2)} %`,
  ]);
  rows.push([]);
  rows.push(['=== COMPTES INDIVIDUELS ===']);
  rows.push([
    'Matricule',
    'Assuré',
    'Organisme',
    'Période',
    'Salaire déclaré',
    'Cotisation payée',
    'Compte alimenté',
    'Anomalie',
  ]);
  for (const c of state.comptes || []) {
    rows.push([
      c.matricule,
      c.nom,
      c.organisme,
      c.periode,
      num(c.salaire),
      num(c.cotisation),
      c.alimente,
      c.anomalie,
    ]);
  }
  const cs = cptStats(state);
  rows.push([
    'Taux NP06 (formule A)',
    cs.np06A === null ? '' : `${fmt(cs.np06A, 2)} %`,
  ]);
  rows.push([]);
  rows.push(['=== ACTIONS CORRECTIVES ===']);
  rows.push([
    'Code',
    'Indicateur',
    'Description',
    'Service responsable',
    'Échéance',
    'Priorité',
    'Statut',
  ]);
  for (const a of state.actions || []) {
    rows.push([
      a.code,
      a.indicateur,
      a.description,
      a.service,
      a.echeance,
      a.priorite,
      a.statut,
    ]);
  }
  rows.push([]);
  rows.push([
    'Note de prudence',
    'La version du référentiel CIPRES étudiée est une « version projet » (V_1-1) ; son statut réglementaire officiel doit être vérifié avant toute présentation comme référentiel définitif.',
  ]);
  downloadCSV(`matrice_conformite_cipres_crt_${stamp}.csv`, toCSV(rows));
}

function parseCSVText(text: string): Array<Record<string, string>> {
  const lines = String(text)
    .replace(/^\ufeff/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim() !== '');
  if (!lines.length) return [];
  const sep =
    lines[0].split(';').length >= lines[0].split(',').length ? ';' : ',';

  const splitLine = (line: string): string[] => {
    const out: string[] = [];
    let cur = '';
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (q && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          q = !q;
        }
      } else if (ch === sep && !q) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  };

  const head = splitLine(lines[0]).map((h) => h.trim().toLowerCase());
  const rows: Array<Record<string, string>> = [];
  for (let k = 1; k < lines.length; k++) {
    const cells = splitLine(lines[k]);
    const obj: Record<string, string> = {};
    head.forEach((h, idx) => {
      obj[h] = (cells[idx] || '').trim();
    });
    rows.push(obj);
  }
  return rows;
}

function pickCol(obj: Record<string, string>, keys: string[]): string {
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== '') return obj[k];
  }
  return '';
}

export function parseDeclarationsCSV(text: string): Declaration[] {
  const rows = parseCSVText(text);
  const imported: Declaration[] = [];
  for (const r of rows) {
    let statutRaw = pickCol(r, ['statut', 'estado']);
    if (!statutRaw) continue;
    statutRaw =
      statutRaw.charAt(0).toUpperCase() + statutRaw.slice(1).toLowerCase();
    if (!['Reçue', 'Tardive', 'Manquante'].includes(statutRaw)) continue;
    const statut = statutRaw as StatutDeclaration;

    const per = pickCol(r, [
      'période attendue',
      'periode',
      'période',
      'período',
    ]);
    if (!per) continue;

    const canalRaw = pickCol(r, ['canal', 'canal de transmission']);
    const canal: CanalDeclaration = /t[eé]l[eé]|portail/i.test(canalRaw)
      ? 'Télédéclaration'
      : 'Papier';

    let isoDate = '';
    const rawDate = pickCol(r, [
      'date de réception',
      'réception',
      'fecha de recepción',
    ]);
    const m = rawDate.match(/^(\d{2})[/\-](\d{2})[/\-](\d{4})$/);
    if (m) isoDate = `${m[3]}-${m[2]}-${m[1]}`;
    else if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) isoDate = rawDate;

    imported.push({
      id: uid(),
      matricule: pickCol(r, ['matricule', 'matrícula']).toUpperCase(),
      organisme: pickCol(r, ['organisme', 'organismo']),
      periode: per,
      dateRec: statut === 'Manquante' ? null : isoDate || null,
      statut,
      canal,
      montant: num(
        pickCol(r, ['montant déclaré', 'montant', 'montant déclaré (fcfa)']),
      ),
      obs: pickCol(r, ['observation', 'observación', 'observacion']),
    });
  }
  return imported;
}
