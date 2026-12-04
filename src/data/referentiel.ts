import type {
  AppState,
  DomaineInfo,
  DomaineKey,
  Indicateur,
  IndicateurCode,
  StatutDeclaration,
  CanalDeclaration,
  AnomalieCompte,
  PrioriteAction,
  StatutAction,
} from '../types/cipres';

export const STORE_KEY = 'cipres_crt_fr_v1';

export const INDICATEURS: Indicateur[] = [
  {
    code: 'RP01',
    domaine: 'recouvrement',
    type: 'RP',
    nom: "Taux de recouvrement à date d'exigibilité",
    norme: 90,
    sens: 'min',
    periodicite: 'Chaque période échue et annuellement',
    priorite: 'Haute',
    definition:
      "Mesure la proportion des cotisations déclarées qui ont été encaissées à leur date d'exigibilité.",
    formule:
      "Cotisations encaissées à date d'exigibilité ÷ cotisations déclarées de la période × 100",
    donnees:
      "Montants déclarés, montants encaissés, périodes de cotisation et dates d'exigibilité.",
    pilote: 'Direction du Recouvrement',
    associes: 'Direction Comptable et Financière, services informatiques',
    outil:
      'Tableau de suivi des déclarations, émissions et encaissements par organisme.',
  },
  {
    code: 'RP02',
    domaine: 'recouvrement',
    type: 'RP',
    nom: 'Taux de recouvrement des cotisations sociales',
    norme: 75,
    sens: 'min',
    periodicite: 'Chaque période échue et annuellement',
    priorite: 'Haute',
    definition:
      "Mesure l'effort global de recouvrement des cotisations mises en recouvrement au cours d'une période.",
    formule:
      'Cotisations encaissées sur la période ÷ cotisations à recouvrer sur la période × 100',
    donnees:
      'Encaissements, arriérés en début de période, déclarations, redressements, remises et admissions en non-valeur.',
    pilote: 'Direction du Recouvrement',
    associes: 'Comptabilité et finances',
    outil: 'Balance de recouvrement par organisme et par période.',
  },
  {
    code: 'NP04',
    domaine: 'recouvrement',
    type: 'NP',
    nom: 'Taux de dégradation du portefeuille des créances cotisants',
    norme: 5,
    sens: 'max',
    periodicite: 'Annuelle',
    priorite: 'Haute',
    definition:
      'Mesure la part des créances douteuses et contentieuses dans le total des créances cotisants.',
    formule:
      'Créances douteuses et contentieuses ÷ total des créances cotisants × 100',
    donnees:
      'Montant total des créances, créances douteuses, créances contentieuses, majorations et pénalités.',
    pilote: 'Direction du Recouvrement',
    associes: 'Comptabilité, finances et service du contentieux',
    outil: "État de classement et d'antériorité des créances.",
  },
  {
    code: 'NP05',
    domaine: 'recouvrement',
    type: 'NP',
    nom: "Taux d'admission en non-valeur",
    norme: 1,
    sens: 'max',
    periodicite: 'Annuelle',
    priorite: 'Moyenne',
    definition:
      "Mesure la proportion des créances cotisants douteuses et contentieuses admises en non-valeur au cours de l'exercice.",
    formule:
      'Montant des cotisations admises en non-valeur ÷ montant des créances cotisants douteuses et contentieuses × 100',
    donnees:
      "Créances déclassées, montants admis en non-valeur et décisions d'autorisation.",
    pilote: 'Direction Comptable et Financière',
    associes: 'Recouvrement et organes compétents',
    outil: 'Registre des admissions en non-valeur.',
  },
  {
    code: 'NP07',
    domaine: 'recouvrement',
    type: 'NP',
    nom: 'Taux de contrôle des employeurs',
    norme: 20,
    sens: 'min',
    periodicite: 'Annuelle',
    priorite: 'Moyenne',
    definition:
      "Mesure la proportion des employeurs contrôlés par rapport à l'effectif d'employeurs actifs en début de période.",
    formule:
      "Nombre d'employeurs contrôlés ÷ nombre d'employeurs actifs en début de période × 100",
    donnees:
      'Fichier des employeurs actifs, liste des employeurs contrôlés et rapports de contrôle.',
    pilote: 'Direction du Recouvrement',
    associes: 'Contrôle interne et services concernés',
    outil: 'Programme annuel de contrôle des organismes cotisants.',
  },
  {
    code: 'NP08',
    domaine: 'recouvrement',
    type: 'NP',
    nom: 'Taux de mise en œuvre du recouvrement forcé',
    norme: null,
    sens: 'min',
    periodicite: 'Annuelle',
    priorite: 'Moyenne',
    definition:
      "Mesure l'utilisation effective des procédures de recouvrement forcé sur les créances en difficulté.",
    formule:
      'Créances contentieuses en recouvrement forcé ÷ créances en difficulté × 100',
    donnees:
      'Registre des dossiers contentieux, procédures engagées et montants en jeu.',
    pilote: 'Direction du Recouvrement',
    associes: 'Service du contentieux et Direction Comptable',
    outil: 'Registre des dossiers contentieux et des procédures.',
  },
  {
    code: 'NP09',
    domaine: 'recouvrement',
    type: 'NP',
    nom: 'Taux de recouvrement contentieux',
    norme: 25,
    sens: 'min',
    periodicite: 'Annuelle',
    priorite: 'Haute',
    definition:
      "Mesure l'efficacité des procédures de recouvrement forcé sur les créances contentieuses.",
    formule:
      'Encaissements par recouvrement forcé ÷ créances contentieuses en début de période × 100',
    donnees:
      'Dossiers contentieux, procédures engagées et encaissements associés.',
    pilote: 'Direction du Recouvrement',
    associes: 'Service du contentieux et Comptabilité',
    outil: 'Registre des dossiers contentieux et des encaissements correspondants.',
  },
  {
    code: 'NP02',
    domaine: 'declarations',
    type: 'NP',
    nom: 'Taux de déclaration des cotisations',
    norme: 90,
    sens: 'min',
    periodicite: 'Chaque période échue et annuellement',
    priorite: 'Haute',
    definition:
      "Mesure le niveau d'exhaustivité des déclarations reçues par rapport aux déclarations attendues.",
    formule:
      'Déclarations reçues sur la période ÷ déclarations attendues sur la période × 100',
    donnees:
      'Liste des employeurs actifs, déclarations attendues, déclarations reçues et périodes concernées.',
    pilote: 'Direction du Recouvrement',
    associes: "Services de gestion des employeurs et systèmes d'information",
    outil: 'Registre centralisé des déclarations attendues et reçues.',
  },
  {
    code: 'NP03',
    domaine: 'declarations',
    type: 'NP',
    nom: 'Taux de télédéclaration des cotisations',
    norme: 80,
    sens: 'min',
    periodicite: 'Chaque période échue et annuellement',
    priorite: 'Moyenne',
    definition:
      "Mesure le niveau d'utilisation des moyens automatisés de déclaration par les employeurs.",
    formule:
      "Employeurs en télédéclaration ÷ effectif global d'employeurs × 100 (formules A et B)",
    donnees:
      'Fichier des employeurs, mode de transmission des déclarations et historique des réceptions.',
    pilote: 'Direction du Recouvrement',
    associes: "Direction des Systèmes d'Information",
    outil: 'Tableau statistique des déclarations par canal de transmission.',
  },
  {
    code: 'NP06',
    domaine: 'comptes',
    type: 'NP',
    nom: "Taux d'alimentation des comptes individuels des assurés",
    norme: 90,
    sens: 'min',
    periodicite: "Annuelle, à la clôture de l'exercice",
    priorite: 'Haute',
    definition:
      'Mesure la proportion des comptes individuels correctement alimentés par rapport aux comptes à alimenter.',
    formule:
      'Comptes correctement alimentés ÷ comptes à alimenter × 100 (formules A et B)',
    donnees:
      "Données d'immatriculation, salaires, périodes cotisées, affiliations, périodes assimilées et données de carrière.",
    pilote: 'Service des Carrières et Comptes Individuels',
    associes: 'Recouvrement, Direction des Prestations et DSI',
    outil: "Tableau de contrôle de l'alimentation des comptes individuels.",
  },
];

export const DOMAINES: Record<DomaineKey, DomaineInfo> = {
  recouvrement: {
    titre: '1 · Recouvrement des cotisations',
    desc: 'Capacité de la CRT à encaisser les cotisations déclarées, maîtriser les créances et suivre les employeurs débiteurs.',
    codes: ['RP01', 'RP02', 'NP04', 'NP05', 'NP07', 'NP08', 'NP09'],
  },
  declarations: {
    titre: '2 · Suivi des déclarations',
    desc: 'Qualité et exhaustivité des déclarations de salaires et cotisations produites par les organismes cotisants.',
    codes: ['NP02', 'NP03'],
  },
  comptes: {
    titre: '3 · Comptes individuels',
    desc: 'Alimentation des comptes individuels et des carrières, condition préalable à la liquidation des pensions.',
    codes: ['NP06'],
  },
};

export const PERIODES = [
  'Novembre 2025',
  'Décembre 2025',
  'Janvier 2026',
  'Février 2026',
  'Mars 2026',
  'Avril 2026',
  'Mai 2026',
  'Juin 2026',
];

export const ECHEANCES: Record<string, string> = {
  'Novembre 2025': '2025-12-15',
  'Décembre 2025': '2026-01-15',
  'Janvier 2026': '2026-02-15',
  'Février 2026': '2026-03-15',
  'Mars 2026': '2026-04-15',
  'Avril 2026': '2026-05-15',
  'Mai 2026': '2026-06-15',
  'Juin 2026': '2026-07-15',
};

export const ORGANISMES = [
  { matricule: 'EMP001', nom: 'Société Togolaise de Banques', ville: 'Lomé' },
  { matricule: 'EMP002', nom: 'Compagnie Énergétique du Togo', ville: 'Lomé' },
  { matricule: 'EMP003', nom: 'Plateforme Portuaire de Lomé', ville: 'Lomé' },
  { matricule: 'EMP004', nom: 'Togo Telecom', ville: 'Lomé' },
  { matricule: 'EMP005', nom: 'Cimenterie du Togo', ville: 'Lomé' },
  {
    matricule: 'EMP006',
    nom: 'Ministère de la Santé (personnel contractuel)',
    ville: 'Lomé',
  },
  { matricule: 'EMP007', nom: 'Université de Lomé', ville: 'Lomé' },
  {
    matricule: 'EMP008',
    nom: 'Négoce et Investissements Krasnah',
    ville: 'Kara',
  },
];

export const ACTIONS_PROPOSEES: Record<IndicateurCode, string[]> = {
  RP01: [
    "Mettre en place un suivi hebdomadaire des émissions non encaissées à l'échéance.",
    'Relancer automatiquement par SMS et courrier les employeurs présentant plus de 15 jours de retard.',
    'Rapprocher mensuellement les émissions avec les encaissements comptables pour fiabiliser le taux.',
  ],
  RP02: [
    "Organiser des commissions de recouvrement par portefeuille d'organismes débiteurs.",
    'Apurer les arriérés antérieurs non rapprochés avec la comptabilité.',
    'Formaliser la procédure des remises et des admissions en non-valeur (réduction maîtrisée).',
  ],
  NP04: [
    "Mettre à jour annuellement l'état de classement et d'antériorité des créances.",
    'Renforcer le suivi des créances de plus de 12 mois et les transférer au contentieux.',
    "Fixer un seuil d'alerte à 4 % avec rapport trimestriel à la Direction Générale.",
  ],
  NP05: [
    'Vérifier que toute admission en non-valeur repose sur une décision dûment autorisée.',
    "Distinguer systématiquement l'irrécouvrabilité comptable de la prescription juridique.",
    'Documenter les dossiers avant tout déclassement de créances.',
  ],
  NP07: [
    'Valider le programme annuel de contrôle avec un objectif minimal de 20 % des employeurs actifs.',
    'Cibler en priorité les secteurs à fort risque déclaratif (BTP, commerce, services).',
    "Publier un rapport trimestriel d'avancement des contrôles réalisés.",
  ],
  NP08: [
    'Ouvrir un registre unique des dossiers contentieux avec délai de procédure.',
    'Fixer un objectif interne de mise en œuvre du recouvrement forcé conforme à la politique du conseil.',
    'Former les agents aux procédures de recouvrement forcé.',
  ],
  NP09: [
    'Concentrer les dossiers à plus fort enjeu sur une équipe dédiée au contentieux.',
    'Suivre les encaissements issus des procédures et leur imputation comptable.',
    'Tenir le registre des condamnations et des exécutions forcées.',
  ],
  NP02: [
    'Relancer dès le 10 du mois les employeurs sans déclaration.',
    'Assainir le fichier des employeurs actifs, suspendus et radiés.',
    'Publier un tableau mensuel des déclarations manquantes par service gestionnaire.',
  ],
  NP03: [
    'Généraliser le portail de télédéclaration et accompagner les organismes déclarant sur papier.',
    'Restreindre progressivement la réception sur support papier sauf dérogation expresse.',
    "Sensibiliser et former les employeurs à l'utilisation du portail.",
  ],
  NP06: [
    "Corriger les interfaces d'intégration des carrières avec la DSI.",
    "Rapprocher chaque période déclarée avec le compte individuel de l'assuré.",
    'Traiter les anomalies selon leur nature : déclaration, paiement ou intégration.',
  ],
};

export const SERVICES_LIST = [
  'Direction du Recouvrement',
  'Direction Comptable et Financière',
  'Service des Carrières et Comptes Individuels',
  "Direction des Systèmes d'Information",
  'Contrôle Interne',
  'Direction des Prestations',
];

export function getIndicateur(code: IndicateurCode): Indicateur | undefined {
  return INDICATEURS.find((i) => i.code === code);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 9);
}

export function createDemoState(): AppState {
  const plan: Array<
    [string, string | null, StatutDeclaration, CanalDeclaration, number, string]
  > = [
    ['Janvier 2026', '2026-02-06', 'Reçue', 'Télédéclaration', 215000000, 'Conforme'],
    ['Janvier 2026', '2026-02-11', 'Reçue', 'Télédéclaration', 142000000, 'Conforme'],
    ['Janvier 2026', '2026-03-02', 'Tardive', 'Papier', 96000000, 'Retard constaté'],
    ['Janvier 2026', '2026-02-14', 'Reçue', 'Télédéclaration', 78000000, 'Conforme'],
    ['Janvier 2026', null, 'Manquante', 'Papier', 0, 'À relancer'],
    ['Janvier 2026', '2026-02-20', 'Reçue', 'Papier', 52000000, 'Conforme'],
    ['Janvier 2026', '2026-02-09', 'Reçue', 'Télédéclaration', 46000000, 'Conforme'],
    ['Janvier 2026', '2026-02-13', 'Reçue', 'Télédéclaration', 18700000, 'Conforme'],
    ['Février 2026', '2026-03-05', 'Reçue', 'Télédéclaration', 221000000, 'Conforme'],
    ['Février 2026', '2026-03-12', 'Reçue', 'Télédéclaration', 148000000, 'Conforme'],
    ['Février 2026', '2026-03-18', 'Reçue', 'Télédéclaration', 101000000, 'Conforme'],
    ['Février 2026', null, 'Manquante', 'Papier', 0, 'À relancer'],
    ['Février 2026', '2026-03-10', 'Reçue', 'Télédéclaration', 80500000, 'Conforme'],
    ['Février 2026', '2026-03-16', 'Reçue', 'Papier', 54000000, 'Conforme'],
    ['Février 2026', '2026-03-20', 'Tardive', 'Papier', 47200000, 'Retard constaté'],
    ['Février 2026', '2026-03-11', 'Reçue', 'Télédéclaration', 19300000, 'Conforme'],
    ['Mars 2026', '2026-04-07', 'Reçue', 'Télédéclaration', 228000000, 'Conforme'],
    ['Mars 2026', '2026-04-13', 'Reçue', 'Télédéclaration', 151000000, 'Conforme'],
    ['Mars 2026', '2026-04-16', 'Reçue', 'Télédéclaration', 99000000, 'Conforme'],
    ['Mars 2026', '2026-04-09', 'Reçue', 'Télédéclaration', 76000000, 'Conforme'],
    ['Mars 2026', '2026-04-14', 'Reçue', 'Télédéclaration', 83000000, 'Conforme'],
    ['Mars 2026', null, 'Manquante', 'Papier', 0, 'À relancer'],
    ['Mars 2026', '2026-04-10', 'Reçue', 'Papier', 61000000, 'Conforme'],
    ['Mars 2026', '2026-04-22', 'Tardive', 'Papier', 18400000, 'Retard constaté'],
  ];

  const declarations = plan.map((p, idx) => {
    const org = ORGANISMES[idx % ORGANISMES.length];
    return {
      id: uid(),
      matricule: org.matricule,
      organisme: org.nom,
      periode: p[0],
      dateRec: p[1],
      statut: p[2],
      canal: p[3],
      montant: p[4],
      obs: p[5],
    };
  });

  const balRaw: Array<
    [string, string, number, number, number, number, number, number, number, number]
  > = [
    ['Société Togolaise de Banques', 'Janvier 2026', 215000000, 168000000, 47000000, 38000000, 2500000, 1200000, 0, 181000000],
    ['Compagnie Énergétique du Togo', 'Janvier 2026', 142000000, 126000000, 16000000, 21000000, 900000, 600000, 0, 133000000],
    ['Plateforme Portuaire de Lomé', 'Janvier 2026', 96000000, 61000000, 35000000, 44000000, 1200000, 400000, 900000, 72000000],
    ['Togo Telecom', 'Janvier 2026', 78000000, 72500000, 5500000, 8600000, 0, 0, 0, 76800000],
    ['Cimenterie du Togo', 'Janvier 2026', 52000000, 18000000, 34000000, 51000000, 300000, 200000, 2400000, 21000000],
    ['Ministère de la Santé (personnel contractuel)', 'Janvier 2026', 46000000, 41500000, 4500000, 6200000, 0, 0, 0, 43100000],
    ['Université de Lomé', 'Janvier 2026', 18700000, 17900000, 800000, 2100000, 0, 0, 0, 18500000],
    ['Négoce et Investissements Krasnah', 'Janvier 2026', 12400000, 4100000, 8300000, 15900000, 150000, 90000, 1300000, 5200000],
    ['Société Togolaise de Banques', 'Février 2026', 221000000, 179000000, 42000000, 47000000, 3100000, 900000, 0, 192000000],
    ['Compagnie Énergétique du Togo', 'Février 2026', 148000000, 131000000, 17000000, 16000000, 700000, 500000, 0, 139000000],
    ['Plateforme Portuaire de Lomé', 'Février 2026', 101000000, 68000000, 33000000, 35000000, 900000, 300000, 900000, 76000000],
    ['Togo Telecom', 'Février 2026', 80500000, 75200000, 5300000, 5500000, 0, 0, 0, 79500000],
    ['Cimenterie du Togo', 'Février 2026', 54000000, 21000000, 33000000, 34000000, 250000, 150000, 2100000, 24500000],
    ['Ministère de la Santé (personnel contractuel)', 'Février 2026', 47200000, 43000000, 4200000, 4500000, 0, 0, 0, 44600000],
    ['Université de Lomé', 'Février 2026', 19300000, 18400000, 900000, 800000, 0, 0, 0, 19100000],
    ['Négoce et Investissements Krasnah', 'Février 2026', 13100000, 5200000, 7900000, 8300000, 0, 80000, 1200000, 6100000],
    ['Société Togolaise de Banques', 'Mars 2026', 228000000, 141000000, 87000000, 42000000, 2800000, 1000000, 0, 168000000],
    ['Compagnie Énergétique du Togo', 'Mars 2026', 151000000, 88000000, 63000000, 17000000, 0, 400000, 0, 96000000],
    ['Plateforme Portuaire de Lomé', 'Mars 2026', 99000000, 39000000, 60000000, 33000000, 0, 0, 900000, 44000000],
    ['Togo Telecom', 'Mars 2026', 76000000, 71000000, 5000000, 5300000, 0, 0, 0, 74800000],
    ['Cimenterie du Togo', 'Mars 2026', 83000000, 27000000, 56000000, 33000000, 0, 0, 2100000, 30000000],
    ['Ministère de la Santé (personnel contractuel)', 'Mars 2026', 61000000, 12000000, 49000000, 4200000, 0, 0, 0, 14000000],
    ['Université de Lomé', 'Mars 2026', 18400000, 16800000, 1600000, 900000, 0, 0, 0, 17500000],
  ];

  const balance = balRaw.map((b) => ({
    id: uid(),
    organisme: b[0],
    periode: b[1],
    declarees: b[2],
    encaissees: b[3],
    restant: b[4],
    arrieres: b[5],
    redressements: b[6],
    remises: b[7],
    nonvaleur: b[8],
    encaisseesPeriode: b[9],
  }));

  const cptRaw: Array<
    [string, string, string, string, number, number, 'Oui' | 'Non', AnomalieCompte]
  > = [
    ['00125', 'Kossi Adjovi', 'Société Togolaise de Banques', 'Mars 2026', 350000, 61250, 'Oui', 'Aucune'],
    ['00126', 'Akouvi Mensah', 'Société Togolaise de Banques', 'Mars 2026', 420000, 73500, 'Non', 'Donnée non intégrée'],
    ['00127', 'Yao Kodjo', 'Compagnie Énergétique du Togo', 'Mars 2026', 0, 0, 'Non', 'Déclaration absente'],
    ['00128', 'Fatoumata Diallo', 'Togo Telecom', 'Mars 2026', 285000, 49875, 'Oui', 'Aucune'],
    ['00129', 'Komlan Agbeko', 'Plateforme Portuaire de Lomé', 'Mars 2026', 310000, 54250, 'Non', 'Déclaration non payée'],
    ['00130', 'Abla Tchalla', 'Université de Lomé', 'Mars 2026', 265000, 46375, 'Oui', 'Aucune'],
    ['00131', 'Moussa Traoré', 'Cimenterie du Togo', 'Mars 2026', 340000, 59500, 'Oui', 'Aucune'],
    ['00132', 'Adjoa Nyaku', 'Ministère de la Santé (personnel contractuel)', 'Mars 2026', 298000, 52150, 'Non', 'Donnée non intégrée'],
    ['00133', 'Sena Amouzou', 'Négoce et Investissements Krasnah', 'Mars 2026', 195000, 34125, 'Oui', 'Aucune'],
    ['00134', 'Mawuli Gbedemah', 'Société Togolaise de Banques', 'Mars 2026', 455000, 79625, 'Oui', 'Aucune'],
    ['00135', 'Afi Kpotsra', 'Compagnie Énergétique du Togo', 'Mars 2026', 372000, 65100, 'Non', 'Donnée non intégrée'],
    ['00136', 'Kodjo Sossou', 'Togo Telecom', 'Mars 2026', 0, 0, 'Non', 'Déclaration absente'],
    ['00137', 'Akou Sélom', 'Plateforme Portuaire de Lomé', 'Mars 2026', 330000, 57750, 'Oui', 'Aucune'],
    ['00138', 'Dédé Lawson', 'Université de Lomé', 'Mars 2026', 240000, 42000, 'Non', 'Déclaration non payée'],
    ['00139', 'Bilal Ouro', 'Cimenterie du Togo', 'Mars 2026', 360000, 63000, 'Oui', 'Aucune'],
    ['00140', 'Akouvi Dogbé', 'Ministère de la Santé (personnel contractuel)', 'Mars 2026', 275000, 48125, 'Oui', 'Aucune'],
    ['00141', 'Komlan Ahiavi', 'Négoce et Investissements Krasnah', 'Mars 2026', 205000, 35875, 'Non', 'Déclaration non payée'],
    ['00142', 'Ama Fiabo', 'Société Togolaise de Banques', 'Mars 2026', 410000, 71750, 'Oui', 'Aucune'],
    ['00143', 'Jean-Pierre Amégan', 'Togo Telecom', 'Mars 2026', 295000, 51625, 'Oui', 'Aucune'],
    ['00144', 'Yawa Batossi', 'Plateforme Portuaire de Lomé', 'Mars 2026', 320000, 56000, 'Non', 'Donnée non intégrée'],
  ];

  const comptes = cptRaw.map((c) => ({
    id: uid(),
    matricule: c[0],
    nom: c[1],
    organisme: c[2],
    periode: c[3],
    salaire: c[4],
    cotisation: c[5],
    alimente: c[6],
    anomalie: c[7],
  }));

  const actRaw: Array<
    [string, IndicateurCode, string, string, string, PrioriteAction, StatutAction]
  > = [
    [
      'AC-001',
      'RP01',
      'Relancer et recouvrer les créances contractées auprès des grands employeurs privés du secteur du BTP.',
      'Direction du Recouvrement',
      '2026-06-30',
      'Haute',
      'En cours',
    ],
    [
      'AC-002',
      'RP02',
      'Régulariser les arriérés antérieurs non rapprochés avec la comptabilité (Cimenterie du Togo et Négoce Krasnah).',
      'Direction Comptable et Financière',
      '2026-07-31',
      'Haute',
      'À initier',
    ],
    [
      'AC-003',
      'NP02',
      'Mettre en place des relances automatiques dès le 10 du mois pour les employeurs ayant déclaré sur support papier.',
      'Direction du Recouvrement',
      '2026-05-31',
      'Haute',
      'En cours',
    ],
    [
      'AC-004',
      'NP03',
      'Déployer le portail de télédéclaration auprès de six organismes déclarant encore sur papier.',
      "Direction des Systèmes d'Information",
      '2026-09-30',
      'Moyenne',
      'À initier',
    ],
    [
      'AC-005',
      'NP06',
      "Corriger les interfaces d'intégration des carrières : 4 comptes non alimentés par défaut d'intégration.",
      "Direction des Systèmes d'Information",
      '2026-06-15',
      'Haute',
      'En cours',
    ],
    [
      'AC-006',
      'NP05',
      "Constituer le dossier d'admission en non-valeur dûment autorisé et documenté.",
      'Direction Comptable et Financière',
      '2026-10-31',
      'Moyenne',
      'À initier',
    ],
    [
      'AC-007',
      'NP07',
      "Valider le programme annuel de contrôle des employeurs avec l'objectif minimal de 20 %.",
      'Direction du Recouvrement',
      '2026-04-30',
      'Moyenne',
      'Terminée',
    ],
  ];

  const actions = actRaw.map((a) => ({
    id: uid(),
    code: a[0],
    indicateur: a[1],
    description: a[2],
    service: a[3],
    echeance: a[4],
    priorite: a[5],
    statut: a[6],
  }));

  return {
    declarations,
    balance,
    comptes,
    actions,
    fiches: {
      NP04: { num: 1480000000, den: 24500000000 },
      NP05: { num: 92000000, den: 1480000000 },
      NP07: { num: 2870, den: 12400 },
      NP08: { num: 6900000000, den: 12900000000 },
      NP09: { num: 1850000000, den: 6900000000 },
    },
  };
}
