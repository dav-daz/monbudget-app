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
    // Mois sélectionné au format 'AAAA-MM' (par défaut : mois réel en cours)
    repartitionFilterMonth: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
    // Inclure ou non les mensualités fixes (dépenses) dans la répartition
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