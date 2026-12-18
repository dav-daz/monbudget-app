import { utilsMethods } from './finance/utils.js';
import { storageMethods } from './finance/storage.js';
import { importExportMethods } from './finance/importExport.js';
import { calculationMethods } from './finance/calculations.js';
import { crudMethods } from './finance/crud.js';

export default function financeApp() {
  return {
    // --- ÉTAT DE L'INTERFACE ---
    currentTab: 'accueil',
    darkMode: document.documentElement.classList.contains('dark'),
    selectedYear: new Date().getFullYear(),
    selectedMonth: new Date().getMonth(),
    balanceSavedToast: false,
    importNotification: { message: '', success: true },

    // --- FILTRES DE L'ONGLET TRANSACTIONS ---
    // Mois sélectionné ('AAAA-MM' par défaut sur le mois en cours, ou 'all')
    transactionFilterMonth: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,

    // Texte saisi dans la barre de recherche par libellé
    txSearchQuery: '',

    // Catégorie sélectionnée ('all' ou ID d'une catégorie, ex: 'cat-alimentation')
    txCategoryFilter: 'all',

    // --- FILTRES DE L'ONGLET RÉPARTITION ---
    // Mode d'affichage : 'single' (1 mois avec donut) ou 'compare' (2 à 3 mois avec barres empilées)
    repartitionMode: 'single',

    // Mois sélectionné en mode 'single' (par défaut : mois réel en cours)
    repartitionFilterMonth: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,

    // Liste des 2 ou 3 mois sélectionnés en mode 'compare' (triés du plus ancien au plus récent)
    repartitionCompareMonths: (() => {
      const months = [];
      const now = new Date();
      for (let i = 2; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
      }
      return months;
    })(),

    // Inclure ou non les mensualités fixes (dépenses) dans la répartition (décoché par défaut)
    repartitionIncludeMensualites: false,

    // --- DONNÉES MÉTIER ---
    soldeInitial: '',
    processedMensualites: [],
    pausedMensualites: [], // Clés "AAAA-M_id" des mensualités en pause ce mois-ci
    categories: [],
    mensualites: [],
    transactions: [],

    // --- ÉTAT DES MODALES ---
    showTransactionModal: false,
    showMensualiteModal: false,
    showCategoryModal: false,
    showDeleteModal: false,
    showBalanceModal: false,

    // Retourne true si au moins une modale est ouverte
    get hasOpenModal() {
      return (
        this.showTransactionModal ||
        this.showMensualiteModal ||
        this.showCategoryModal ||
        this.showDeleteModal ||
        this.showBalanceModal
      );
    },

    tempBalance: 0,

    // --- SUPPRESSION ---
    deleteTargetType: null,
    deleteTargetId: null,
    deleteModalMessage: '',

    // --- FORMULAIRES ---
    txForm: { id: null, label: '', amount: '', type: 'debit', date: new Date().toISOString().split('T')[0], categoryId: 'cat-divers' },
    mForm: { id: null, label: '', amount: '', type: 'debit', day: 1, categoryId: 'cat-divers' },
    catForm: { id: null, name: '', color: '#10b981' },

    // --- MÉTHODES ASSEMBLÉES ---
    ...utilsMethods,
    ...storageMethods,
    ...importExportMethods,
    ...calculationMethods,
    ...crudMethods
  };
}