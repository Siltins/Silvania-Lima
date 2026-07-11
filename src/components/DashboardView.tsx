import React, { useState, useMemo } from 'react';
import { 
  BankAccount, 
  CreditCard, 
  Transaction, 
  Investment, 
  Goal, 
  Category, 
  AppConfig 
} from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle, 
  Calendar, 
  PiggyBank, 
  CreditCard as CardIcon, 
  Briefcase, 
  Percent, 
  ChevronRight,
  Filter,
  RefreshCw,
  ShoppingBag,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Award
} from 'lucide-react';

interface DashboardViewProps {
  transactions: Transaction[];
  accounts: BankAccount[];
  cards: CreditCard[];
  investments: Investment[];
  goals: Goal[];
  categories: Category[];
  config: AppConfig;
}

export default function DashboardView({ 
  transactions, 
  accounts, 
  cards, 
  investments, 
  goals, 
  categories, 
  config 
}: DashboardViewProps) {
  
  // 1. FILTERS STATE
  const [filterYear, setFilterYear] = useState<string>(config.year.toString());
  const [filterMonth, setFilterMonth] = useState<string>(config.currentMonth);
  const [filterAccount, setFilterAccount] = useState<string>('Todas');
  const [filterCategory, setFilterCategory] = useState<string>('Todas');
  const [filterCard, setFilterCard] = useState<string>('Todos');
  const [filterType, setFilterType] = useState<string>('Todos');
  const [filterStatus, setFilterStatus] = useState<string>('Todos');

  // Reset Filters
  const resetFilters = () => {
    setFilterYear('Todas');
    setFilterMonth('Todas');
    setFilterAccount('Todas');
    setFilterCategory('Todas');
    setFilterCard('Todos');
    setFilterType('Todos');
    setFilterStatus('Todos');
  };

  // Extract unique years and months from transactions for filter select
  const yearsList = useMemo(() => {
    const years = transactions.map(t => t.year);
    const uniqueYears = Array.from(new Set([config.year, ...years]));
    return uniqueYears.sort((a, b) => b - a);
  }, [transactions, config.year]);

  const monthsList = [
    'Todas', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  // Helper formatting currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // 2. APPLY FILTERS TO TRANSACTIONS
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (filterYear !== 'Todas' && t.year.toString() !== filterYear) return false;
      if (filterMonth !== 'Todas' && t.month !== filterMonth) return false;
      if (filterAccount !== 'Todas' && t.account !== filterAccount) return false;
      if (filterCategory !== 'Todas' && t.category !== filterCategory) return false;
      if (filterCard !== 'Todos' && (filterCard === 'Nenhum' ? !!t.card : t.card !== filterCard)) return false;
      if (filterType !== 'Todos' && t.type !== filterType) return false;
      if (filterStatus !== 'Todos') {
        const isPaid = filterStatus === 'Pago';
        if (t.paid !== isPaid) return false;
      }
      return true;
    });
  }, [transactions, filterYear, filterMonth, filterAccount, filterCategory, filterCard, filterType, filterStatus]);

  // 3. CORE CALCULATIONS FOR UPPER CARDS
  
  // Dynamic current account balances
  const totalBankBalances = useMemo(() => {
    return accounts.reduce((acc, curr) => acc + curr.currentBalance, 0);
  }, [accounts]);

  // Total Invested
  const totalInvested = useMemo(() => {
    return investments.reduce((acc, curr) => acc + curr.currentValue, 0);
  }, [investments]);

  // Outstanding/Open invoices sum
  const totalOutstandingCreditCard = useMemo(() => {
    // Sum of all unpaid credit card transactions
    return transactions
      .filter(t => t.type === 'Despesa' && t.paymentMethod === 'Cartão de Crédito' && !t.paid)
      .reduce((acc, curr) => acc + curr.value, 0);
  }, [transactions]);

  // Patrimônio = Total Bank Balances + Investments - Outstanding Card Debts
  const netWorth = useMemo(() => {
    return totalBankBalances + totalInvested - totalOutstandingCreditCard;
  }, [totalBankBalances, totalInvested, totalOutstandingCreditCard]);

  // Filtered period stats
  const periodIncomes = useMemo(() => {
    return filteredTransactions
      .filter(t => t.type === 'Receita')
      .reduce((acc, curr) => acc + curr.value, 0);
  }, [filteredTransactions]);

  const periodExpenses = useMemo(() => {
    return filteredTransactions
      .filter(t => t.type === 'Despesa')
      .reduce((acc, curr) => acc + curr.value, 0);
  }, [filteredTransactions]);

  const periodSavings = useMemo(() => {
    return periodIncomes - periodExpenses;
  }, [periodIncomes, periodExpenses]);

  // Meta de Economia (let's assume target is 30% of income)
  const savingsGoalPercentage = 30; 
  const savingsGoalValue = useMemo(() => {
    return periodIncomes * (savingsGoalPercentage / 100);
  }, [periodIncomes]);

  const actualSavingsPercentage = useMemo(() => {
    if (periodIncomes === 0) return 0;
    return Math.max(0, (periodSavings / periodIncomes) * 100);
  }, [periodSavings, periodIncomes]);

  // 4. INDICATORS & INSIGHTS
  const indicators = useMemo(() => {
    const expenseTx = filteredTransactions.filter(t => t.type === 'Despesa');
    const incomeTx = filteredTransactions.filter(t => t.type === 'Receita');
    
    // Sort expenses to find the largest
    const sortedExpenses = [...expenseTx].sort((a, b) => b.value - a.value);
    const largestExpense = sortedExpenses[0] || null;

    // Sort incomes to find the largest
    const sortedIncomes = [...incomeTx].sort((a, b) => b.value - a.value);
    const largestIncome = sortedIncomes[0] || null;

    // Categorized expenses
    const categoryTotals: Record<string, number> = {};
    expenseTx.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.value;
    });

    let largestCategory = 'Nenhuma';
    let maxCatVal = 0;
    Object.entries(categoryTotals).forEach(([cat, val]) => {
      if (val > maxCatVal) {
        maxCatVal = val;
        largestCategory = cat;
      }
    });

    const totalTxCount = filteredTransactions.length;
    const avgExpense = expenseTx.length > 0 ? periodExpenses / expenseTx.length : 0;
    const expenseToIncomeRatio = periodIncomes > 0 ? (periodExpenses / periodIncomes) * 100 : 0;

    return {
      largestExpense,
      largestIncome,
      largestCategory,
      largestCategoryValue: maxCatVal,
      totalTxCount,
      avgExpense,
      expenseToIncomeRatio,
      savingsRatio: periodIncomes > 0 ? (periodSavings / periodIncomes) * 100 : 0
    };
  }, [filteredTransactions, periodIncomes, periodExpenses, periodSavings]);

  // 5. ALERT CONDITIONS
  const alerts = useMemo(() => {
    const list: { type: 'warning' | 'danger' | 'success' | 'info'; title: string; desc: string }[] = [];

    // Alert: Saldo negativo
    accounts.forEach(acc => {
      if (acc.currentBalance < 0) {
        list.push({
          type: 'danger',
          title: `Saldo Negativo: ${acc.bank}`,
          desc: `O saldo atual é de ${formatCurrency(acc.currentBalance)}. Considere transferir recursos.`
        });
      }
    });

    // Alert: Fatura próxima do vencimento (simulated or checking open card totals)
    cards.forEach(card => {
      if (card.limit - card.availableLimit > card.limit * 0.8) {
        list.push({
          type: 'warning',
          title: `Limite Crítico: ${card.name}`,
          desc: `Você já utilizou mais de 80% do limite de ${formatCurrency(card.limit)}.`
        });
      }
    });

    // Alert: Contas vencidas / não pagas pendentes do mês atual
    const pendingCount = transactions.filter(t => !t.paid && t.month === config.currentMonth && t.year === config.year).length;
    if (pendingCount > 0) {
      list.push({
        type: 'warning',
        title: `${pendingCount} Transações Pendentes`,
        desc: `Existem contas não pagas agendadas para ${config.currentMonth}.`
      });
    }

    // Alert: Meta atingida
    goals.forEach(g => {
      if (g.progress >= 100) {
        list.push({
          type: 'success',
          title: `Meta Alcançada: ${g.objective}`,
          desc: `Parabéns! Você atingiu 100% do objetivo de poupança para esta meta.`
        });
      }
    });

    // Alert: Categoria acima do orçamento (Excesso em Alimentação/Lazer se passa de 1500)
    const categoryTotals: Record<string, number> = {};
    filteredTransactions.filter(t => t.type === 'Despesa').forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.value;
    });

    Object.entries(categoryTotals).forEach(([cat, val]) => {
      if (val > 1500 && cat !== 'Moradia' && cat !== 'Investimentos') {
        list.push({
          type: 'danger',
          title: `Orçamento Estourado: ${cat}`,
          desc: `Gastos em ${cat} atingiram ${formatCurrency(val)}, superando o limite ideal de R$ 1.500,00.`
        });
      }
    });

    // Default alert if nothing else
    if (list.length === 0) {
      list.push({
        type: 'info',
        title: 'Finanças Saudáveis',
        desc: 'Nenhum alerta crítico para o período selecionado. Continue monitorando seus gastos!'
      });
    }

    return list;
  }, [accounts, cards, transactions, goals, filteredTransactions, config]);

  // 6. CHART DATA GENERATION
  
  // A. Monthly Income vs Expenses (Last 6 months of 2026 for comparison)
  const monthlyChartData = useMemo(() => {
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho'];
    return months.map(m => {
      const inc = transactions
        .filter(t => t.month === m && t.year === 2026 && t.type === 'Receita')
        .reduce((sum, t) => sum + t.value, 0);
      const exp = transactions
        .filter(t => t.month === m && t.year === 2026 && t.type === 'Despesa')
        .reduce((sum, t) => sum + t.value, 0);
      return { month: m, Income: inc, Expense: exp };
    });
  }, [transactions]);

  // B. Expenses by Category Breakdown (Filtered)
  const categoryChartData = useMemo(() => {
    const totals: Record<string, number> = {};
    filteredTransactions
      .filter(t => t.type === 'Despesa')
      .forEach(t => {
        totals[t.category] = (totals[t.category] || 0) + t.value;
      });

    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); // top 5
  }, [filteredTransactions]);

  // C. Incomes by Category Breakdown (Filtered)
  const incomeCategoryChartData = useMemo(() => {
    const totals: Record<string, number> = {};
    filteredTransactions
      .filter(t => t.type === 'Receita')
      .forEach(t => {
        totals[t.category] = (totals[t.category] || 0) + t.value;
      });

    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions]);

  // D. Card spending distribution
  const cardSpendingData = useMemo(() => {
    const totals: Record<string, number> = {};
    filteredTransactions
      .filter(t => t.type === 'Despesa' && t.paymentMethod === 'Cartão de Crédito' && t.card)
      .forEach(t => {
        const cardName = t.card || 'Outro';
        totals[cardName] = (totals[cardName] || 0) + t.value;
      });
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [filteredTransactions]);

  return (
    <div className="space-y-6">
      
      {/* 1. HEADER & GLOBAL FILTERS */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Painel de Controle ApexFin</h2>
            <p className="text-sm text-slate-400">Monitore sua saúde financeira em tempo real com atualizações automáticas.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button 
              onClick={resetFilters}
              className="flex items-center gap-2 px-3 py-2 text-slate-500 hover:text-violet-600 bg-slate-50 hover:bg-violet-50 rounded-xl text-xs font-medium transition-colors border border-transparent hover:border-violet-100"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Limpar Filtros
            </button>
            <span className="text-xs text-slate-400 font-medium px-2 py-1 bg-slate-100 rounded-lg flex items-center gap-1">
              <Filter className="w-3 h-3" />
              Filtros Ativos
            </span>
          </div>
        </div>

        {/* Dynamic Select Filters */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          
          {/* Ano */}
          <div className="space-y-1.5">
            <label className="text-xxs text-slate-400 uppercase font-bold tracking-wider">Ano</label>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            >
              <option value="Todas">Todos Anos</option>
              {yearsList.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Mês */}
          <div className="space-y-1.5">
            <label className="text-xxs text-slate-400 uppercase font-bold tracking-wider">Mês</label>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            >
              {monthsList.map(m => (
                <option key={m} value={m}>{m === 'Todas' ? 'Todos Meses' : m}</option>
              ))}
            </select>
          </div>

          {/* Conta */}
          <div className="space-y-1.5">
            <label className="text-xxs text-slate-400 uppercase font-bold tracking-wider">Conta Bancária</label>
            <select
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            >
              <option value="Todas">Todas Contas</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.bank}>{acc.bank}</option>
              ))}
            </select>
          </div>

          {/* Categoria */}
          <div className="space-y-1.5">
            <label className="text-xxs text-slate-400 uppercase font-bold tracking-wider">Categoria</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            >
              <option value="Todas">Todas Categorias</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Cartão */}
          <div className="space-y-1.5">
            <label className="text-xxs text-slate-400 uppercase font-bold tracking-wider">Cartão</label>
            <select
              value={filterCard}
              onChange={(e) => setFilterCard(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            >
              <option value="Todos">Todos Cartões</option>
              <option value="Nenhum">Sem Cartão</option>
              {cards.map(card => (
                <option key={card.id} value={card.bank}>{card.name}</option>
              ))}
            </select>
          </div>

          {/* Tipo */}
          <div className="space-y-1.5">
            <label className="text-xxs text-slate-400 uppercase font-bold tracking-wider">Tipo</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            >
              <option value="Todos">Todos Tipos</option>
              <option value="Receita">Receita</option>
              <option value="Despesa">Despesa</option>
            </select>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <label className="text-xxs text-slate-400 uppercase font-bold tracking-wider">Status Pago</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            >
              <option value="Todos">Todos</option>
              <option value="Pago">Pago / Conciliado</option>
              <option value="Pendente">Pendente</option>
            </select>
          </div>

        </div>
      </div>

      {/* 2. TOP METRIC CARDS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Saldo Atual */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 block">Saldo das Contas</span>
            <span className="text-xl font-bold text-slate-800 block tracking-tight">
              {formatCurrency(totalBankBalances)}
            </span>
            <div className="flex items-center gap-1 text-emerald-600 text-xxs font-medium">
              <span className="px-1.5 py-0.5 bg-emerald-50 rounded">Disponível</span>
              <span>Lançado em {accounts.length} bancos</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-violet-50/20 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
        </div>

        {/* Card 2: Receitas do Mês */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 block">Receitas {filterMonth !== 'Todas' ? `(${filterMonth})` : '(Filtrado)'}</span>
            <span className="text-xl font-bold text-emerald-600 block tracking-tight">
              {formatCurrency(periodIncomes)}
            </span>
            <div className="flex items-center gap-1 text-emerald-600 text-xxs font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Soma das entradas ativas</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50/20 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
        </div>

        {/* Card 3: Despesas do Mês */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 block">Despesas {filterMonth !== 'Todas' ? `(${filterMonth})` : '(Filtrado)'}</span>
            <span className="text-xl font-bold text-rose-500 block tracking-tight">
              {formatCurrency(periodExpenses)}
            </span>
            <div className="flex items-center gap-1 text-rose-500 text-xxs font-medium">
              <ArrowDownRight className="w-3.5 h-3.5" />
              <span>Total de saídas registradas</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-50 flex items-center justify-center">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50/20 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
        </div>

        {/* Card 4: Economia do Mês */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 block">Economia Líquida</span>
            <span className={`text-xl font-bold block tracking-tight ${periodSavings >= 0 ? 'text-violet-600' : 'text-rose-500'}`}>
              {formatCurrency(periodSavings)}
            </span>
            <div className="flex items-center gap-1 text-slate-500 text-xxs font-medium">
              <Percent className="w-3 h-3" />
              <span>Taxa de poupança: <strong className="text-slate-700">{actualSavingsPercentage.toFixed(1)}%</strong></span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <PiggyBank className="w-5 h-5" />
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-violet-50/20 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
        </div>

        {/* Card 5: Patrimônio Líquido */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 block">Patrimônio Líquido</span>
            <span className="text-xl font-bold text-indigo-600 block tracking-tight">
              {formatCurrency(netWorth)}
            </span>
            <div className="flex items-center gap-1 text-slate-500 text-xxs font-medium">
              <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded">Saúde Geral</span>
              <span>Contas + Inv - Faturas</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        {/* Card 6: Total Investido */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 block">Total Investido</span>
            <span className="text-xl font-bold text-amber-600 block tracking-tight">
              {formatCurrency(totalInvested)}
            </span>
            <div className="flex items-center gap-1 text-slate-500 text-xxs font-medium">
              <span>Rendimento consolidado ativo</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        {/* Card 7: Fatura do Cartão */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 block">Faturas em Aberto</span>
            <span className="text-xl font-bold text-violet-700 block tracking-tight">
              {formatCurrency(totalOutstandingCreditCard)}
            </span>
            <div className="flex items-center gap-1 text-rose-500 text-xxs font-medium">
              <span>Soma das compras parceladas/mês</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <CardIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Card 8: Meta de Economia */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 block">Meta de Economia</span>
            <span className="text-xl font-bold text-blue-600 block tracking-tight">
              {formatCurrency(savingsGoalValue)}
            </span>
            <div className="flex items-center gap-1 text-slate-500 text-xxs font-medium">
              <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded">Alvo de 30%</span>
              <span>Atingido: <strong>{actualSavingsPercentage >= 30 ? 'Sim 🎉' : 'Pendente'}</strong></span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* 3. ALERTS & NOTIFICATIONS */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          Alertas e Alvoroços Financeiros Automáticos
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {alerts.map((alert, index) => (
            <div 
              key={index} 
              className={`p-4 rounded-xl border flex gap-3 items-start ${
                alert.type === 'danger' ? 'bg-rose-50/50 border-rose-100 text-rose-900' :
                alert.type === 'warning' ? 'bg-amber-50/50 border-amber-100 text-amber-900' :
                alert.type === 'success' ? 'bg-emerald-50/50 border-emerald-100 text-emerald-900' :
                'bg-slate-50 border-slate-100 text-slate-700'
              }`}
            >
              <div className={`p-1.5 rounded-lg ${
                alert.type === 'danger' ? 'bg-rose-100 text-rose-600' :
                alert.type === 'warning' ? 'bg-amber-100 text-amber-600' :
                alert.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                'bg-slate-200 text-slate-600'
              }`}>
                {alert.type === 'danger' && <AlertTriangle className="w-4 h-4" />}
                {alert.type === 'warning' && <AlertTriangle className="w-4 h-4" />}
                {alert.type === 'success' && <CheckCircle className="w-4 h-4" />}
                {alert.type === 'info' && <CheckCircle className="w-4 h-4" />}
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold block">{alert.title}</span>
                <p className="text-xxs opacity-90 leading-relaxed">{alert.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. MAIN CHARTS AND BREAKDOWNS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart A: Fluxo de Caixa Mensal (Receitas x Despesas) */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Fluxo de Caixa Mensal (2026)</h3>
                <p className="text-xxs text-slate-400">Comparativo histórico de Receitas vs Despesas</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-xxs font-medium text-slate-600">
                  <span className="w-2.5 h-2.5 bg-violet-600 rounded-sm" />
                  Receitas
                </div>
                <div className="flex items-center gap-1 text-xxs font-medium text-slate-600">
                  <span className="w-2.5 h-2.5 bg-rose-400 rounded-sm" />
                  Despesas
                </div>
              </div>
            </div>

            {/* Custom Responsive SVG Chart Bar */}
            <div className="h-64 w-full flex items-end justify-between pt-6 px-2 border-b border-slate-100">
              {monthlyChartData.map((d, index) => {
                const maxVal = Math.max(...monthlyChartData.map(v => Math.max(v.Income, v.Expense)), 1000);
                const incomeHeight = `${(d.Income / maxVal) * 85}%`;
                const expenseHeight = `${(d.Expense / maxVal) * 85}%`;

                return (
                  <div key={index} className="flex-1 flex flex-col items-center group relative px-1">
                    {/* Hover Tooltip */}
                    <div className="absolute bottom-full mb-2 bg-slate-800 text-white rounded px-2 py-1 text-xxs font-mono opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 text-center whitespace-nowrap shadow-md">
                      <p className="font-semibold text-emerald-400">Receita: {formatCurrency(d.Income)}</p>
                      <p className="font-semibold text-rose-400">Despesa: {formatCurrency(d.Expense)}</p>
                    </div>

                    <div className="w-full flex items-end justify-center gap-1 h-44">
                      {/* Income Bar */}
                      <div 
                        style={{ height: incomeHeight }} 
                        className="w-3 md:w-5 bg-violet-600 hover:bg-violet-700 rounded-t-sm transition-all duration-300 shadow-sm"
                      />
                      {/* Expense Bar */}
                      <div 
                        style={{ height: expenseHeight }} 
                        className="w-3 md:w-5 bg-rose-400 hover:bg-rose-500 rounded-t-sm transition-all duration-300 shadow-sm"
                      />
                    </div>
                    <span className="text-xxs text-slate-400 mt-2 font-medium truncate w-full text-center">
                      {d.month.slice(0, 3)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="text-xxs text-slate-400 italic text-right mt-2">
            Passe o mouse sobre as barras para ver valores consolidados.
          </div>
        </div>

        {/* Chart B: Despesas por Categoria (Top 5) */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-1">Maiores Despesas do Mês</h3>
            <p className="text-xxs text-slate-400 mb-4">Breakdown por categorias de consumo</p>

            <div className="space-y-4">
              {categoryChartData.length === 0 ? (
                <div className="text-center py-10 text-slate-300 text-xs font-medium">
                  Sem despesas registradas no período.
                </div>
              ) : (
                categoryChartData.map((item, index) => {
                  const maxVal = categoryChartData[0]?.value || 1;
                  const pct = (item.value / maxVal) * 100;
                  const totalPct = periodExpenses > 0 ? (item.value / periodExpenses) * 100 : 0;

                  return (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-violet-500" />
                          {item.name}
                        </span>
                        <span className="font-mono font-semibold text-slate-800">
                          {formatCurrency(item.value)}
                        </span>
                      </div>
                      <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                        <div 
                          style={{ width: `${pct}%` }} 
                          className="bg-violet-600 h-full rounded-full transition-all duration-500"
                        />
                      </div>
                      <div className="text-right text-xxs text-slate-400">
                        Representa {totalPct.toFixed(1)}% do total de gastos
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
            <span className="text-xxs text-slate-400 font-medium">Total Consolidado de Gastos</span>
            <span className="text-xs font-bold text-rose-500">{formatCurrency(periodExpenses)}</span>
          </div>
        </div>

      </div>

      {/* 5. SECONDARY CHARTS & DETAILED STATS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Card C: Receitas por Categoria */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-1">Origem das Receitas</h3>
          <p className="text-xxs text-slate-400 mb-4">Distribuição de entradas financeiras</p>

          <div className="space-y-4">
            {incomeCategoryChartData.length === 0 ? (
              <div className="text-center py-10 text-slate-300 text-xs font-medium">
                Sem receitas registradas no período.
              </div>
            ) : (
              incomeCategoryChartData.map((item, index) => {
                const totalVal = periodIncomes || 1;
                const pct = (item.value / totalVal) * 100;

                return (
                  <div key={index} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{item.name}</span>
                      <span className="font-mono font-bold text-emerald-600">{formatCurrency(item.value)}</span>
                    </div>
                    <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                      <div 
                        style={{ width: `${pct}%` }} 
                        className="bg-emerald-500 h-full rounded-full"
                      />
                    </div>
                    <span className="text-xxs text-slate-400 block text-right">{pct.toFixed(1)}% do total recebido</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Card D: Gastos por Cartão de Crédito */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-1">Gastos por Cartão</h3>
            <p className="text-xxs text-slate-400 mb-4">Utilização de limites e parcelamentos</p>

            <div className="space-y-4">
              {cardSpendingData.length === 0 ? (
                <div className="text-center py-10 text-slate-300 text-xs font-medium">
                  Sem compras em cartões registradas no período.
                </div>
              ) : (
                cardSpendingData.map((item, index) => {
                  const cardConfig = cards.find(c => c.bank === item.name);
                  const cardLimit = cardConfig?.limit || 10000;
                  const pctOfLimit = (item.value / cardLimit) * 100;

                  return (
                    <div key={index} className="space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                          <CardIcon className="w-3.5 h-3.5 text-violet-600" />
                          {item.name}
                        </span>
                        <span className="font-mono font-bold text-slate-800">{formatCurrency(item.value)}</span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          style={{ width: `${Math.min(pctOfLimit, 100)}%` }} 
                          className={`h-full rounded-full ${pctOfLimit > 80 ? 'bg-rose-500' : 'bg-violet-600'}`}
                        />
                      </div>
                      <div className="flex justify-between text-xxs text-slate-400">
                        <span>Limite: {formatCurrency(cardLimit)}</span>
                        <span>{pctOfLimit.toFixed(1)}% consumido</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <div className="text-xxs text-slate-400 leading-relaxed mt-4 bg-violet-50/50 p-3 rounded-xl border border-violet-100/50">
            <strong>Dica de Economia:</strong> Para evitar juros, pague as faturas integralmente até a data de vencimento correspondente.
          </div>
        </div>

        {/* Card E: Indicadores Rápidos & Métricas Consolidadas */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-1">Métricas Rápidas</h3>
          <p className="text-xxs text-slate-400 mb-4">Informações automáticas consolidadas</p>

          <div className="space-y-3 font-medium text-xs">
            
            {/* Maior Gasto */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50/50 rounded-xl border border-slate-100/30">
              <span className="text-slate-500">Maior Gasto do Período:</span>
              <div className="text-right">
                <span className="text-rose-500 font-bold block">
                  {indicators.largestExpense ? formatCurrency(indicators.largestExpense.value) : 'R$ 0,00'}
                </span>
                <span className="text-xxs text-slate-400 truncate max-w-[120px] block">
                  {indicators.largestExpense ? indicators.largestExpense.description : 'Nenhum'}
                </span>
              </div>
            </div>

            {/* Maior Categoria de Gasto */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50/50 rounded-xl border border-slate-100/30">
              <span className="text-slate-500">Principal Categoria:</span>
              <div className="text-right">
                <span className="text-slate-800 font-bold block">{indicators.largestCategory}</span>
                <span className="text-xxs text-slate-400 block">{formatCurrency(indicators.largestCategoryValue)}</span>
              </div>
            </div>

            {/* Maior Receita */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50/50 rounded-xl border border-slate-100/30">
              <span className="text-slate-500">Maior Entrada Única:</span>
              <div className="text-right">
                <span className="text-emerald-600 font-bold block">
                  {indicators.largestIncome ? formatCurrency(indicators.largestIncome.value) : 'R$ 0,00'}
                </span>
                <span className="text-xxs text-slate-400 block">
                  {indicators.largestIncome ? indicators.largestIncome.description : 'Nenhuma'}
                </span>
              </div>
            </div>

            {/* Quantidade de Transações */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50/50 rounded-xl border border-slate-100/30">
              <span className="text-slate-500">Total de Transações:</span>
              <span className="text-slate-800 font-bold">{indicators.totalTxCount} lançamentos</span>
            </div>

            {/* Ticket Médio */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50/50 rounded-xl border border-slate-100/30">
              <span className="text-slate-500">Ticket Médio de Saída:</span>
              <span className="text-slate-800 font-bold">{formatCurrency(indicators.avgExpense)}</span>
            </div>

            {/* % Gasto da Renda */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50/50 rounded-xl border border-slate-100/30">
              <span className="text-slate-500">Comprometimento de Renda:</span>
              <span className={`font-bold ${indicators.expenseToIncomeRatio > 80 ? 'text-rose-500' : 'text-emerald-600'}`}>
                {indicators.expenseToIncomeRatio.toFixed(1)}%
              </span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
