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
    transactionFilterMonth: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
    balanceSavedToast: false,
    importNotification: { message: '', success: true },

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