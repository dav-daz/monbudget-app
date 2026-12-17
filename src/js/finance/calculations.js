// navigation entre les mois, le moteur de prévisionnel, les filtres (5 dernières transactions, mois précédents) et tous les calculs de totaux.

import { monthNames } from './utils.js';

export const calculationMethods = {
  // --- NAVIGATION MOIS ---
  currentMonthLabel() {
    return `${monthNames[this.selectedMonth]} ${this.selectedYear}`;
  },

  prevMonth() {
    if (this.selectedMonth === 0) {
      this.selectedMonth = 11;
      this.selectedYear--;
    } else {
      this.selectedMonth--;
    }
  },

  nextMonth() {
    if (this.selectedMonth === 11) {
      this.selectedMonth = 0;
      this.selectedYear++;
    } else {
      this.selectedMonth++;
    }
  },

  isCurrentRealMonth() {
    const now = new Date();
    return this.selectedYear === now.getFullYear() && this.selectedMonth === now.getMonth();
  },

  goToCurrentMonth() {
    const now = new Date();
    this.selectedYear = now.getFullYear();
    this.selectedMonth = now.getMonth();
    this.checkPassedMensualites();
  },

  // Vérifie si une mensualité est mise en pause pour le mois réel en cours
  isMensualitePaused(m) {
    if (!this.isCurrentRealMonth()) return false;
    return this.pausedMensualites.includes(this.getMensualiteMonthKey(m.id));
  },

  // Vérifie si une mensualité est passée (automatiquement ou par passage forcé)
  isPassedInMonth(m) {
    if (!this.isCurrentRealMonth()) {
      const now = new Date();
      const target = new Date(this.selectedYear, this.selectedMonth, 1);
      return target < new Date(now.getFullYear(), now.getMonth(), 1);
    }
    const key = this.getMensualiteMonthKey(m.id);
    // Une mensualité en pause n'est jamais considérée comme passée
    if (this.pausedMensualites.includes(key)) return false;
    return this.processedMensualites.includes(key) || m.day <= this.getCurrentDay();
  },

  // --- PRÉVISIONNEL ---
  computeChainMonth(targetY, targetM) {
    const now = new Date();
    const curY = now.getFullYear();
    const curM = now.getMonth();

    if (targetY === curY && targetM === curM) {
      return this.soldeInitial + this.getMensualitesRestantesTotal();
    }

    const targetDate = new Date(targetY, targetM, 1);
    const realDate = new Date(curY, curM, 1);

    if (targetDate > realDate) {
      const prevY = targetM === 0 ? targetY - 1 : targetY;
      const prevM = targetM === 0 ? 11 : targetM - 1;
      const prevBudget = this.computeChainMonth(prevY, prevM);
      const totalMensualites = this.mensualites.reduce((acc, ms) => ms.type === 'credit' ? acc + ms.amount : acc - ms.amount, 0);
      return prevBudget + totalMensualites;
    } else {
      const txs = this.transactions.filter(t => {
        if (!t.date) return false;
        const [ty, tm] = t.date.split('-').map(Number);
        return ty === targetY && (tm - 1) === targetM;
      });
      const txNet = txs.reduce((acc, t) => t.type === 'credit' ? acc + t.amount : acc - t.amount, 0);
      const mNet = this.mensualites.reduce((acc, ms) => ms.type === 'credit' ? acc + ms.amount : acc - ms.amount, 0);
      return txNet + mNet;
    }
  },

  getBudgetActuelForSelectedMonth() {
    if (this.isCurrentRealMonth()) return this.soldeInitial;
    const prevY = this.selectedMonth === 0 ? this.selectedYear - 1 : this.selectedYear;
    const prevM = this.selectedMonth === 0 ? 11 : this.selectedMonth - 1;
    return this.computeChainMonth(prevY, prevM);
  },

  getMensualitesTotalForSelectedMonth() {
    if (this.isCurrentRealMonth()) return this.getMensualitesRestantesTotal();
    return this.mensualites.reduce((acc, m) => m.type === 'credit' ? acc + m.amount : acc - m.amount, 0);
  },

  getPrevisionnelFinDeMoisForSelectedMonth() {
    if (this.isCurrentRealMonth()) return this.soldeInitial + this.getMensualitesRestantesTotal();
    const budgetActuel = this.getBudgetActuelForSelectedMonth();
    const totalMensualitesNet = this.mensualites.reduce((acc, m) => m.type === 'credit' ? acc + m.amount : acc - m.amount, 0);
    return budgetActuel + totalMensualitesNet;
  },

  // Calcule le "Reste à passer" en excluant les mensualités déjà passées/forcées et celles en pause
  getMensualitesRestantesTotal() {
    const currentDay = this.getCurrentDay();
    return this.mensualites
      .filter(m => {
        const key = this.getMensualiteMonthKey(m.id);
        const isProcessed = this.processedMensualites.includes(key);
        const isPaused = this.pausedMensualites.includes(key);
        return !isProcessed && !isPaused && m.day > currentDay;
      })
      .reduce((acc, m) => m.type === 'credit' ? acc + m.amount : acc - m.amount, 0);
  },

  // --- FILTRES, TRIS & TOTAUX ---
  getTransactionsForSelectedMonth() {
    return this.transactions.filter(t => {
      if (!t.date) return false;
      const [y, m] = t.date.split('-').map(Number);
      return y === this.selectedYear && (m - 1) === this.selectedMonth;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  getRecentTransactionsForSelectedMonth(limit = 5) {
    return this.getTransactionsForSelectedMonth().slice(0, limit);
  },

  getPreviousMonthsOptions() {
    const currentKey = this.getCurrentMonthKey();
    const monthsSet = new Set();

    this.transactions.forEach(t => {
      if (!t.date) return;
      const monthKey = t.date.slice(0, 7);
      if (monthKey < currentKey) monthsSet.add(monthKey);
    });

    return Array.from(monthsSet)
      .sort((a, b) => b.localeCompare(a))
      .map(key => {
        const [year, month] = key.split('-').map(Number);
        return { value: key, label: `${monthNames[month - 1]} ${year}` };
      });
  },

  /**
   * Normalise une chaîne de caractères pour la recherche :
   * passe en minuscules et supprime les accents (ex: "Épicerie" -> "epicerie").
   */
  normalizeText(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  },

  /**
   * Retourne les transactions filtrées par mois (transactionFilterMonth),
   * par catégorie (txCategoryFilter) et par libellé (txSearchQuery),
   * triées de la plus récente à la plus ancienne.
   */
  getFilteredTransactions() {
    const query = this.normalizeText(this.txSearchQuery.trim());

    return this.transactions
      .filter(t => {
        // 1. Filtre par mois ('AAAA-MM' ou 'all')
        if (this.transactionFilterMonth !== 'all' && !t.date.startsWith(this.transactionFilterMonth)) {
          return false;
        }

        // 2. Filtre par catégorie
        if (this.txCategoryFilter !== 'all' && t.categoryId !== this.txCategoryFilter) {
          return false;
        }

        // 3. Filtre par recherche sur le libellé (insensible à la casse et aux accents)
        if (query && !this.normalizeText(t.label).includes(query)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  /**
   * Indique si au moins un filtre de recherche ou de catégorie est actif
   * (utile pour afficher le bouton "Réinitialiser").
   */
  hasActiveTxFilters() {
    return this.txSearchQuery.trim() !== '' || this.txCategoryFilter !== 'all';
  },

  /**
   * Réinitialise la recherche et le filtre de catégorie (conserve le mois sélectionné).
   */
  resetTransactionFilters() {
    this.txSearchQuery = '';
    this.txCategoryFilter = 'all';
  },

  getTotalTransactionsCreditsFiltered() {
    return this.getFilteredTransactions().filter(t => t.type === 'credit').reduce((a, t) => a + t.amount, 0);
  },

  getTotalTransactionsDepensesFiltered() {
    return this.getFilteredTransactions().filter(t => t.type === 'debit').reduce((a, t) => a + t.amount, 0);
  },

  getTotalMensualitesCredits() {
    return this.mensualites
      .filter(m => m.type === 'credit' && !this.isMensualitePaused(m))
      .reduce((a, m) => a + m.amount, 0);
  },

  getTotalMensualitesDepenses() {
    return this.mensualites
      .filter(m => m.type === 'debit' && !this.isMensualitePaused(m))
      .reduce((a, m) => a + m.amount, 0);
  },

  getSortedMensualites() {
    return [...this.mensualites].sort((a, b) => a.day - b.day);
  },

  getSortedTransactions() {
    return [...this.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
  }
};