export type DomaineKey = 'recouvrement' | 'declarations' | 'comptes';

export type PanelKey =
  | 'dashboard'
  | 'matrice'
  | 'fiches'
  | 'declarations'
  | 'balance'
  | 'comptes'
  | 'actions'
  | 'prudence';

export type StatutConformite = 'conforme' | 'partiel' | 'non' | 'none';

export type IndicateurCode =
  | 'RP01'
  | 'RP02'
  | 'NP04'
  | 'NP05'
  | 'NP07'
  | 'NP08'
  | 'NP09'
  | 'NP02'
  | 'NP03'
  | 'NP06';

export interface Indicateur {
  code: IndicateurCode;
  domaine: DomaineKey;
  type: 'RP' | 'NP';
  nom: string;
  norme: number | null;
  sens: 'min' | 'max';
  periodicite: string;
  priorite: 'Haute' | 'Moyenne';
  definition: string;
  formule: string;
  donnees: string;
  pilote: string;
  associes: string;
  outil: string;
}

export interface DomaineInfo {
  titre: string;
  desc: string;
  codes: IndicateurCode[];
}

export type StatutDeclaration = 'Reçue' | 'Tardive' | 'Manquante';
export type CanalDeclaration = 'Télédéclaration' | 'Papier';

export interface Declaration {
  id: string;
  matricule: string;
  organisme: string;
  periode: string;
  dateRec: string | null;
  statut: StatutDeclaration;
  canal: CanalDeclaration;
  montant: number;
  obs: string;
}

export interface BalanceLigne {
  id: string;
  organisme: string;
  periode: string;
  declarees: number;
  encaissees: number;
  restant: number;
  arrieres: number;
  redressements: number;
  remises: number;
  nonvaleur: number;
  encaisseesPeriode: number;
}

export type AnomalieCompte =
  | 'Aucune'
  | 'Déclaration absente'
  | 'Déclaration non payée'
  | 'Donnée non intégrée';

export interface CompteIndividuel {
  id: string;
  matricule: string;
  nom: string;
  organisme: string;
  periode: string;
  salaire: number;
  cotisation: number;
  alimente: 'Oui' | 'Non';
  anomalie: AnomalieCompte;
}

export type PrioriteAction = 'Haute' | 'Moyenne' | 'Basse';
export type StatutAction = 'À initier' | 'En cours' | 'Terminée' | 'Bloquée';

export interface ActionCorrective {
  id: string;
  code: string;
  indicateur: IndicateurCode;
  description: string;
  service: string;
  echeance: string;
  priorite: PrioriteAction;
  statut: StatutAction;
}

export interface FicheSaisie {
  num: number;
  den: number;
}

export interface AppState {
  declarations: Declaration[];
  balance: BalanceLigne[];
  comptes: CompteIndividuel[];
  actions: ActionCorrective[];
  fiches: Partial<Record<IndicateurCode, FicheSaisie>>;
}

export interface EvaluationResult {
  valeur: number | null;
  statut: StatutConformite;
  ecart?: number;
  norme: number | null;
}
