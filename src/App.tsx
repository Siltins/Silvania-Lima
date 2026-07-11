import React, { useState, useEffect, useMemo } from 'react';
import { BankAccount, CreditCard, Transaction, Investment, Goal, Category, AppConfig } from './types';
import { 
  DEFAULT_CATEGORIES, 
  DEFAULT_ACCOUNTS, 
  DEFAULT_CARDS, 
  DEFAULT_INVESTMENTS, 
  DEFAULT_GOALS, 
  DEFAULT_CONFIG, 
  DEFAULT_TRANSACTIONS 
} from './data/defaultData';

// Component Views
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import TransactionsView from './components/TransactionsView';
import AccountsView from './components/AccountsView';
import CardsView from './components/CardsView';
import InvoicesView from './components/InvoicesView';
import ReceitasView from './components/ReceitasView';
import DespesasView from './components/DespesasView';
import InvestmentsView from './components/InvestmentsView';
import GoalsView from './components/GoalsView';
import CategoriesView from './components/CategoriesView';
import ConfigView from './components/ConfigView';
import LoginView from './components/LoginView';
import AdminView from './components/AdminView';

// Firebase SDK and config
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { Settings, LogOut, FileSpreadsheet, Menu, Cloud, Loader2, CloudAlert } from 'lucide-react';

export default function App() {
  
  // 1. AUTHENTICATION & MULTI-USER STATE STATES
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // States for financial data (fallback to default, updated by database sync)
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [accounts, setAccounts] = useState<BankAccount[]>(DEFAULT_ACCOUNTS);
  const [cards, setCards] = useState<CreditCard[]>(DEFAULT_CARDS);
  const [investments, setInvestments] = useState<Investment[]>(DEFAULT_INVESTMENTS);
  const [goals, setGoals] = useState<Goal[]>(DEFAULT_GOALS);
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [transactions, setTransactions] = useState<Transaction[]>(DEFAULT_TRANSACTIONS);

  // Detect if administrator (smlima2006@gmail.com) is logged in
  const isAdmin = useMemo(() => {
    return auth.currentUser?.email === 'smlima2006@gmail.com';
  }, [currentUser]);

  // Auth State Listener & Firestore Loader
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setLoadingData(true);
        setSyncError(null);
        try {
          // 1. Check if user is blocked or needs root user document creation
          const userDocRef = doc(db, `users/${user.uid}`);
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const userData = userDocSnap.data();
            if (userData.blocked) {
              alert("Seu acesso foi suspenso ou bloqueado pelo administrador. Entre em contato com o suporte.");
              await signOut(auth);
              setCurrentUser(null);
              setLoadingData(false);
              setLoadingAuth(false);
              return;
            }
          } else {
            // Document creation for backward compatibility
            await setDoc(userDocRef, {
              uid: user.uid,
              email: user.email || '',
              name: user.displayName || user.email?.split('@')[0] || 'Usuário',
              createdAt: new Date().toISOString(),
              blocked: false
            });
          }

          setCurrentUser(user.uid);

          const [
            configSnap,
            categoriesSnap,
            accountsSnap,
            cardsSnap,
            investmentsSnap,
            goalsSnap,
            transactionsSnap
          ] = await Promise.all([
            getDoc(doc(db, `users/${user.uid}/data/config`)),
            getDoc(doc(db, `users/${user.uid}/data/categories`)),
            getDoc(doc(db, `users/${user.uid}/data/accounts`)),
            getDoc(doc(db, `users/${user.uid}/data/cards`)),
            getDoc(doc(db, `users/${user.uid}/data/investments`)),
            getDoc(doc(db, `users/${user.uid}/data/goals`)),
            getDoc(doc(db, `users/${user.uid}/data/transactions`))
          ]);

          if (configSnap.exists()) setConfig(configSnap.data() as AppConfig);
          if (categoriesSnap.exists()) setCategories(categoriesSnap.data().list || []);
          if (accountsSnap.exists()) setAccounts(accountsSnap.data().list || []);
          if (cardsSnap.exists()) setCards(cardsSnap.data().list || []);
          if (investmentsSnap.exists()) setInvestments(investmentsSnap.data().list || []);
          if (goalsSnap.exists()) setGoals(goalsSnap.data().list || []);
          if (transactionsSnap.exists()) setTransactions(transactionsSnap.data().list || []);
        } catch (err) {
          console.error("Erro ao carregar dados do usuário:", err);
          setSyncError("Não foi possível sincronizar todos os dados da nuvem.");
        } finally {
          setLoadingData(false);
        }
      } else {
        const isDemo = localStorage.getItem('excel_fin_demo_active') === 'true';
        if (isDemo) {
          setCurrentUser('demo');
          const savedCat = localStorage.getItem('excel_fin_categories');
          const savedAcc = localStorage.getItem('excel_fin_accounts');
          const savedCard = localStorage.getItem('excel_fin_cards');
          const savedInv = localStorage.getItem('excel_fin_investments');
          const savedGoal = localStorage.getItem('excel_fin_goals');
          const savedConf = localStorage.getItem('excel_fin_config');
          const savedTx = localStorage.getItem('excel_fin_transactions');

          if (savedCat) setCategories(JSON.parse(savedCat));
          if (savedAcc) setAccounts(JSON.parse(savedAcc));
          if (savedCard) setCards(JSON.parse(savedCard));
          if (savedInv) setInvestments(JSON.parse(savedInv));
          if (savedGoal) setGoals(JSON.parse(savedGoal));
          if (savedConf) setConfig(JSON.parse(savedConf));
          if (savedTx) setTransactions(JSON.parse(savedTx));
        } else {
          setCurrentUser(null);
        }
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  // Handler for successful login/registration
  const handleLoginSuccess = (uid: string, isDemo?: boolean) => {
    if (isDemo) {
      localStorage.setItem('excel_fin_demo_active', 'true');
      setCurrentUser('demo');
      const savedCat = localStorage.getItem('excel_fin_categories');
      const savedAcc = localStorage.getItem('excel_fin_accounts');
      const savedCard = localStorage.getItem('excel_fin_cards');
      const savedInv = localStorage.getItem('excel_fin_investments');
      const savedGoal = localStorage.getItem('excel_fin_goals');
      const savedConf = localStorage.getItem('excel_fin_config');
      const savedTx = localStorage.getItem('excel_fin_transactions');

      setCategories(savedCat ? JSON.parse(savedCat) : DEFAULT_CATEGORIES);
      setAccounts(savedAcc ? JSON.parse(savedAcc) : DEFAULT_ACCOUNTS);
      setCards(savedCard ? JSON.parse(savedCard) : DEFAULT_CARDS);
      setInvestments(savedInv ? JSON.parse(savedInv) : DEFAULT_INVESTMENTS);
      setGoals(savedGoal ? JSON.parse(savedGoal) : DEFAULT_GOALS);
      setConfig(savedConf ? JSON.parse(savedConf) : DEFAULT_CONFIG);
      setTransactions(savedTx ? JSON.parse(savedTx) : DEFAULT_TRANSACTIONS);
    } else {
      localStorage.removeItem('excel_fin_demo_active');
      setCurrentUser(uid);
    }
  };

  // Logout Handler
  const handleLogout = async () => {
    localStorage.removeItem('excel_fin_demo_active');
    await signOut(auth);
    setCurrentUser(null);
    setActiveTab('dashboard');
  };

  // Helper to sync changes to Firestore
  const saveToFirestore = async (key: string, data: any) => {
    if (!currentUser || currentUser === 'demo' || loadingData) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      await setDoc(doc(db, `users/${currentUser}/data/${key}`), data);
    } catch (err: any) {
      console.error(`Erro ao salvar ${key} no Firestore:`, err);
      setSyncError('Erro ao atualizar na nuvem.');
    } finally {
      setIsSyncing(false);
    }
  };

  // SYNC STATE TO LOCAL STORAGE (Only in Guest / Demo mode)
  useEffect(() => {
    if (currentUser === 'demo') {
      localStorage.setItem('excel_fin_categories', JSON.stringify(categories));
    }
  }, [categories, currentUser]);

  useEffect(() => {
    if (currentUser === 'demo') {
      localStorage.setItem('excel_fin_accounts', JSON.stringify(accounts));
    }
  }, [accounts, currentUser]);

  useEffect(() => {
    if (currentUser === 'demo') {
      localStorage.setItem('excel_fin_cards', JSON.stringify(cards));
    }
  }, [cards, currentUser]);

  useEffect(() => {
    if (currentUser === 'demo') {
      localStorage.setItem('excel_fin_investments', JSON.stringify(investments));
    }
  }, [investments, currentUser]);

  useEffect(() => {
    if (currentUser === 'demo') {
      localStorage.setItem('excel_fin_goals', JSON.stringify(goals));
    }
  }, [goals, currentUser]);

  useEffect(() => {
    if (currentUser === 'demo') {
      localStorage.setItem('excel_fin_config', JSON.stringify(config));
    }
  }, [config, currentUser]);

  useEffect(() => {
    if (currentUser === 'demo') {
      localStorage.setItem('excel_fin_transactions', JSON.stringify(transactions));
    }
  }, [transactions, currentUser]);

  // SYNC STATE TO FIRESTORE (Real Cloud DB, guarded by loading state)
  useEffect(() => {
    if (currentUser && currentUser !== 'demo' && !loadingData) {
      saveToFirestore('categories', { list: categories });
    }
  }, [categories, currentUser, loadingData]);

  useEffect(() => {
    if (currentUser && currentUser !== 'demo' && !loadingData) {
      saveToFirestore('accounts', { list: accounts });
    }
  }, [accounts, currentUser, loadingData]);

  useEffect(() => {
    if (currentUser && currentUser !== 'demo' && !loadingData) {
      saveToFirestore('cards', { list: cards });
    }
  }, [cards, currentUser, loadingData]);

  useEffect(() => {
    if (currentUser && currentUser !== 'demo' && !loadingData) {
      saveToFirestore('investments', { list: investments });
    }
  }, [investments, currentUser, loadingData]);

  useEffect(() => {
    if (currentUser && currentUser !== 'demo' && !loadingData) {
      saveToFirestore('goals', { list: goals });
    }
  }, [goals, currentUser, loadingData]);

  useEffect(() => {
    if (currentUser && currentUser !== 'demo' && !loadingData) {
      saveToFirestore('config', config);
    }
  }, [config, currentUser, loadingData]);

  useEffect(() => {
    if (currentUser && currentUser !== 'demo' && !loadingData) {
      saveToFirestore('transactions', { list: transactions });
    }
  }, [transactions, currentUser, loadingData]);


  // 3. DYNAMIC SPREADSHEET FORMULA ENGINES (Calculates balances, limits etc. automatically from transaction logs)
  
  // Re-calculate accounts balance
  const computedAccounts = useMemo(() => {
    return accounts.map(acc => {
      // Find all paid revenues for this bank account
      const totalRevenues = transactions
        .filter(t => t.type === 'Receita' && t.account === acc.bank && t.paid)
        .reduce((sum, t) => sum + t.value, 0);

      // Find all paid expenses for this bank account (not paid by credit card)
      const totalExpenses = transactions
        .filter(t => t.type === 'Despesa' && t.account === acc.bank && t.paid && t.paymentMethod !== 'Cartão de Crédito')
        .reduce((sum, t) => sum + t.value, 0);

      return {
        ...acc,
        currentBalance: acc.initialBalance + totalRevenues - totalExpenses
      };
    });
  }, [accounts, transactions]);

  // Re-calculate credit card available limits
  const computedCards = useMemo(() => {
    return cards.map(card => {
      // Sum of all outstanding (unpaid) card purchases
      const spent = transactions
        .filter(t => t.type === 'Despesa' && t.paymentMethod === 'Cartão de Crédito' && t.card === card.bank && !t.paid)
        .reduce((sum, t) => sum + t.value, 0);

      return {
        ...card,
        availableLimit: Math.max(0, card.limit - spent)
      };
    });
  }, [cards, transactions]);

  // Re-calculate goals progress
  const computedGoals = useMemo(() => {
    return goals.map(g => {
      const progress = Math.min(100, Math.max(0, (g.currentValue / g.targetValue) * 100));
      let status: 'Em progresso' | 'Atingida' | 'Crítica' = 'Em progresso';
      if (progress >= 100) status = 'Atingida';
      else if (progress < 15) status = 'Crítica';

      return {
        ...g,
        progress,
        status
      };
    });
  }, [goals]);

  // 4. ACTION DISPATCHERS
  
  // Create dynamic transaction (extract month and year automatically from date string)
  const handleAddTransaction = (newTx: Omit<Transaction, 'id' | 'month' | 'year'>) => {
    const txDate = new Date(newTx.date);
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const txMonth = months[txDate.getUTCMonth()];
    const txYear = txDate.getUTCFullYear();

    const created: Transaction = {
      ...newTx,
      id: `t-${Date.now()}`,
      month: txMonth,
      year: txYear
    };

    setTransactions(prev => [created, ...prev]);
  };

  const handleEditTransaction = (id: string, updated: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        const merged = { ...t, ...updated };
        if (updated.date) {
          const txDate = new Date(updated.date);
          const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
          merged.month = months[txDate.getUTCMonth()];
          merged.year = txDate.getUTCFullYear();
        }
        return merged;
      }
      return t;
    }));
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  // Bank accounts
  const handleAddAccount = (newAcc: Omit<BankAccount, 'id' | 'currentBalance'>) => {
    const created: BankAccount = {
      ...newAcc,
      id: `acc-${Date.now()}`,
      currentBalance: newAcc.initialBalance
    };
    setAccounts(prev => [...prev, created]);
  };

  const handleDeleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  const handleUpdateInitialBalance = (id: string, value: number) => {
    setAccounts(prev => prev.map(a => a.id === id ? { ...a, initialBalance: value } : a));
  };

  // Credit cards
  const handleAddCard = (newCard: Omit<CreditCard, 'id' | 'availableLimit'>) => {
    const created: CreditCard = {
      ...newCard,
      id: `card-${Date.now()}`,
      availableLimit: newCard.limit
    };
    setCards(prev => [...prev, created]);
  };

  const handleDeleteCard = (id: string) => {
    setCards(prev => prev.filter(c => c.id !== id));
  };

  const handleUpdateLimit = (id: string, limit: number) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, limit } : c));
  };

  // Pay Credit Card Invoice
  const handlePayInvoice = (cardBankName: string, month: string, year: number, accountId: string, totalValue: number) => {
    const bankAccount = accounts.find(a => a.id === accountId);
    if (!bankAccount) return;

    // 1. Add a transaction registering payment of this invoice
    handleAddTransaction({
      date: new Date().toISOString().split('T')[0],
      description: `Pagamento Fatura ${cardBankName}`,
      type: 'Despesa',
      category: 'Outros',
      subcategory: 'Pagamento de Fatura',
      account: bankAccount.bank,
      value: totalValue,
      paid: true,
      paymentMethod: 'Pix',
      observation: `Fatura de ${month}/${year} quitada automaticamente`
    });

    // 2. Mark all credit card transactions of this card/month/year as paid (conciliados)
    // This restores the credit card limit automatically!
    setTransactions(prev => prev.map(t => {
      if (t.type === 'Despesa' && t.paymentMethod === 'Cartão de Crédito' && t.card === cardBankName && t.month === month && t.year === year) {
        return { ...t, paid: true };
      }
      return t;
    }));
  };

  // Investments
  const handleAddInvestment = (newInv: Omit<Investment, 'id'>) => {
    const created: Investment = {
      ...newInv,
      id: `inv-${Date.now()}`
    };
    setInvestments(prev => [...prev, created]);
  };

  const handleDeleteInvestment = (id: string) => {
    setInvestments(prev => prev.filter(i => i.id !== id));
  };

  const handleUpdateInvestmentValue = (id: string, currentValue: number) => {
    setInvestments(prev => prev.map(i => {
      if (i.id === id) {
        const yieldPercent = ((currentValue - i.appliedValue) / i.appliedValue) * 100;
        return { ...i, currentValue, yieldPercent };
      }
      return i;
    }));
  };

  // Goals
  const handleAddGoal = (newGoal: Omit<Goal, 'id' | 'progress' | 'status'>) => {
    const created: Goal = {
      ...newGoal,
      id: `goal-${Date.now()}`,
      progress: (newGoal.currentValue / newGoal.targetValue) * 100,
      status: 'Em progresso'
    };
    setGoals(prev => [...prev, created]);
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const handleUpdateGoalProgress = (id: string, currentValue: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === id) {
        return { ...g, currentValue };
      }
      return g;
    }));
  };

  // Categories
  const handleAddCategory = (newCat: Omit<Category, 'id'>) => {
    const created: Category = {
      ...newCat,
      id: `cat-${Date.now()}`
    };
    setCategories(prev => [...prev, created]);
  };

  const handleDeleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const handleAddSubcategory = (categoryId: string, subName: string) => {
    setCategories(prev => prev.map(c => {
      if (c.id === categoryId && !c.subcategories.includes(subName)) {
        return { ...c, subcategories: [...c.subcategories, subName] };
      }
      return c;
    }));
  };

  // Config
  const handleSaveConfig = (updated: AppConfig) => {
    setConfig(updated);
  };

  // Reset entire spreadsheet back to default demo presets
  const handleResetData = () => {
    setCategories(DEFAULT_CATEGORIES);
    setAccounts(DEFAULT_ACCOUNTS);
    setCards(DEFAULT_CARDS);
    setInvestments(DEFAULT_INVESTMENTS);
    setGoals(DEFAULT_GOALS);
    setConfig(DEFAULT_CONFIG);
    setTransactions(DEFAULT_TRANSACTIONS);
    setActiveTab('dashboard');
  };

  // Clear all database entries to start fresh with a clean slate
  const handleClearAllData = () => {
    setTransactions([]);
    setAccounts([]);
    setCards([]);
    setInvestments([]);
    setGoals([]);
    setCategories(DEFAULT_CATEGORIES); // keep standard starting categories so the user doesn't have to recreate folder structures, they can customize them under Categorias tab
    setConfig(prev => ({
      ...prev,
      currentMonth: new Date().toLocaleDateString('pt-BR', { month: 'long' }).charAt(0).toUpperCase() + new Date().toLocaleDateString('pt-BR', { month: 'long' }).slice(1),
      year: new Date().getFullYear(),
    }));
    setActiveTab('dashboard');
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center text-white shadow-lg animate-pulse">
            <FileSpreadsheet className="w-8 h-8" />
          </div>
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
            <span>Verificando autenticação...</span>
          </div>
          <p className="text-slate-500 text-xs font-mono">ApexFin v1.0</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginView onSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-600 font-sans antialiased selection:bg-violet-100 selection:text-violet-900">
      
      {/* Dynamic Left Sidebar Menu */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        config={config} 
        isOpenMobile={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
        isAdmin={isAdmin}
      />

      {/* Main Panel Content with sticky top bar */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Sticky Top Header bar resembling standard premium web applications */}
        <header id="app-top-header" className="bg-white border-b border-slate-100 px-4 md:px-8 py-3 md:py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm shadow-slate-100/10">
          <div className="flex items-center gap-2 md:gap-3">
            {/* Mobile Hamburger menu */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-1 text-slate-500 hover:text-violet-600 hover:bg-slate-50 rounded-xl transition-all"
              aria-label="Abrir menu"
              id="mobile-menu-btn"
            >
              <Menu className="w-5 h-5" />
            </button>
            <FileSpreadsheet className="w-5 h-5 text-violet-600 shrink-0" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono line-clamp-1">ApexFin • Inteligência Financeira</span>
          </div>

          <div className="flex items-center gap-2 md:gap-4 text-xs font-medium shrink-0">
            {/* Syncing Cloud Indicator */}
            {currentUser && currentUser !== 'demo' && (
              <span className="flex items-center gap-1.5 text-slate-500 text-xxs font-semibold bg-slate-50 px-2.5 py-1.5 rounded-lg md:rounded-xl border border-slate-100 shadow-sm">
                {loadingData ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 text-violet-500 animate-spin" />
                    <span className="hidden sm:inline">Sincronizando...</span>
                  </>
                ) : isSyncing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 text-violet-500 animate-spin" />
                    <span className="hidden sm:inline">Salvando...</span>
                  </>
                ) : syncError ? (
                  <>
                    <CloudAlert className="w-3.5 h-3.5 text-rose-500" />
                    <span className="hidden sm:inline text-rose-500">Erro de sincronização</span>
                  </>
                ) : (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="hidden sm:inline text-emerald-600">Salvo na Nuvem</span>
                  </>
                )}
              </span>
            )}

            {currentUser === 'demo' && (
              <span className="flex items-center gap-1 text-amber-700 text-xxs font-bold bg-amber-50 px-2.5 py-1.5 rounded-lg md:rounded-xl border border-amber-100">
                Convidado (Local)
              </span>
            )}

            {/* Period selector status indicator */}
            <span className="bg-violet-50 text-violet-700 px-2.5 md:px-3 py-1 md:py-1.5 rounded-lg md:rounded-xl font-bold flex items-center gap-1 md:gap-1.5 border border-violet-100 text-xxs md:text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-600 animate-pulse" />
              <span className="hidden sm:inline">Período: </span>{config.currentMonth} / {config.year}
            </span>

            {/* Quick action config link */}
            <button 
              onClick={() => setActiveTab('settings')}
              className="p-1.5 md:p-2 text-slate-400 hover:text-violet-600 hover:bg-slate-50 rounded-xl transition-all"
              title="Ir para Configurações"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Logout button */}
            <button 
              onClick={handleLogout}
              className="p-1.5 md:p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
              title="Sair da Conta"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline text-xxs font-bold">Sair</span>
            </button>
          </div>
        </header>

        {/* View render hub */}
        <div className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto space-y-6">
          
          {activeTab === 'dashboard' && (
            <DashboardView 
              transactions={transactions} 
              accounts={computedAccounts} 
              cards={computedCards} 
              investments={investments} 
              goals={computedGoals} 
              categories={categories} 
              config={config} 
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView 
              transactions={transactions} 
              categories={categories} 
              accounts={computedAccounts} 
              cards={computedCards} 
              onAddTransaction={handleAddTransaction} 
              onEditTransaction={handleEditTransaction} 
              onDeleteTransaction={handleDeleteTransaction} 
            />
          )}

          {activeTab === 'accounts' && (
            <AccountsView 
              accounts={computedAccounts} 
              onAddAccount={handleAddAccount} 
              onDeleteAccount={handleDeleteAccount} 
              onUpdateInitialBalance={handleUpdateInitialBalance}
            />
          )}

          {activeTab === 'cards' && (
            <CardsView 
              cards={computedCards} 
              transactions={transactions} 
              onAddCard={handleAddCard} 
              onDeleteCard={handleDeleteCard} 
              onUpdateLimit={handleUpdateLimit}
            />
          )}

          {activeTab === 'invoices' && (
            <InvoicesView 
              cards={computedCards} 
              transactions={transactions} 
              accounts={computedAccounts}
              onPayInvoice={handlePayInvoice} 
            />
          )}

          {activeTab === 'receitas' && (
            <ReceitasView 
              categories={categories} 
              accounts={computedAccounts} 
              onAddTransaction={handleAddTransaction} 
            />
          )}

          {activeTab === 'despesas' && (
            <DespesasView 
              categories={categories} 
              accounts={computedAccounts} 
              cards={computedCards} 
              onAddTransaction={handleAddTransaction} 
            />
          )}

          {activeTab === 'investments' && (
            <InvestmentsView 
              investments={investments} 
              onAddInvestment={handleAddInvestment} 
              onDeleteInvestment={handleDeleteInvestment} 
              onUpdateValue={handleUpdateInvestmentValue}
            />
          )}

          {activeTab === 'goals' && (
            <GoalsView 
              goals={computedGoals} 
              onAddGoal={handleAddGoal} 
              onDeleteGoal={handleDeleteGoal} 
              onUpdateProgress={handleUpdateGoalProgress}
            />
          )}

          {activeTab === 'categories' && (
            <CategoriesView 
              categories={categories} 
              onAddCategory={handleAddCategory} 
              onDeleteCategory={handleDeleteCategory} 
              onAddSubcategory={handleAddSubcategory} 
            />
          )}

          {activeTab === 'settings' && (
            <ConfigView 
              config={config} 
              onSaveConfig={handleSaveConfig} 
              onResetData={handleResetData} 
              onClearAllData={handleClearAllData}
            />
          )}

          {activeTab === 'admin' && isAdmin && (
            <AdminView />
          )}

        </div>

      </main>

    </div>
  );
}
