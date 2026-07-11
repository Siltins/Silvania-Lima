import React, { useState, useMemo } from 'react';
import { Transaction, Category, BankAccount, CreditCard } from '../types';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Download, 
  Filter, 
  SlidersHorizontal,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar
} from 'lucide-react';

interface TransactionsViewProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: BankAccount[];
  cards: CreditCard[];
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'month' | 'year'>) => void;
  onEditTransaction: (id: string, updated: Partial<Transaction>) => void;
  onDeleteTransaction: (id: string) => void;
}

export default function TransactionsView({
  transactions,
  categories,
  accounts,
  cards,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction
}: TransactionsViewProps) {
  
  // States
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'Todos' | 'Receita' | 'Despesa'>('Todos');
  const [filterCategory, setFilterCategory] = useState('Todas');
  
  // Form states for adding transaction
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<'Receita' | 'Despesa'>('Despesa');
  const [newCategory, setNewCategory] = useState('');
  const [newSubcategory, setNewSubcategory] = useState('');
  const [newAccount, setNewAccount] = useState('');
  const [newCard, setNewCard] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newPaid, setNewPaid] = useState(true);
  const [newPaymentMethod, setNewPaymentMethod] = useState('Pix');
  const [newObservation, setNewObservation] = useState('');

  // Editing transaction state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState<Partial<Transaction>>({});

  // Dynamic lists depending on type
  const availableCategories = useMemo(() => {
    return categories.filter(c => c.type === newType);
  }, [categories, newType]);

  const availableSubcategories = useMemo(() => {
    const found = categories.find(c => c.name === newCategory);
    return found ? found.subcategories : [];
  }, [categories, newCategory]);

  // Handle category change in form to pre-set first subcategory
  const handleCategoryChange = (catName: string) => {
    setNewCategory(catName);
    const found = categories.find(c => c.name === catName);
    if (found && found.subcategories.length > 0) {
      setNewSubcategory(found.subcategories[0]);
    } else {
      setNewSubcategory('');
    }
  };

  // Handle Type Change in form
  const handleTypeChange = (type: 'Receita' | 'Despesa') => {
    setNewType(type);
    const filtered = categories.filter(c => c.type === type);
    if (filtered.length > 0) {
      handleCategoryChange(filtered[0].name);
    } else {
      setNewCategory('');
      setNewSubcategory('');
    }

    if (type === 'Receita') {
      setNewCard('');
      setNewPaymentMethod('Transferência');
    } else {
      setNewPaymentMethod('Pix');
    }
  };

  // Submit new transaction
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim() || !newValue || parseFloat(newValue) <= 0) {
      alert('Por favor, preencha os campos de descrição e valor corretamente.');
      return;
    }

    onAddTransaction({
      date: newDate,
      description: newDesc,
      type: newType,
      category: newCategory || (availableCategories[0]?.name || 'Outros'),
      subcategory: newSubcategory || (availableSubcategories[0] || 'Outros'),
      account: newAccount || (accounts[0]?.bank || 'Banco Itaú'),
      card: newType === 'Despesa' && newPaymentMethod === 'Cartão de Crédito' ? (newCard || cards[0]?.bank) : undefined,
      value: parseFloat(newValue),
      paid: newPaid,
      paymentMethod: newPaymentMethod,
      observation: newObservation
    });

    // Reset Form
    setNewDesc('');
    setNewValue('');
    setNewObservation('');
    setShowAddForm(false);
  };

  // Filter & Search Logic for Table
  const filteredAndSortedTransactions = useMemo(() => {
    return transactions
      .filter(tx => {
        const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (tx.observation && tx.observation.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesType = filterType === 'Todos' || tx.type === filterType;
        const matchesCategory = filterCategory === 'Todas' || tx.category === filterCategory;

        return matchesSearch && matchesType && matchesCategory;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchTerm, filterType, filterCategory]);

  // Export to CSV Function
  const handleExportCSV = () => {
    const headers = ['Data', 'Descricao', 'Tipo', 'Categoria', 'Subcategoria', 'Conta', 'Cartao', 'Valor', 'Pago', 'Forma Pagamento', 'Mes', 'Ano', 'Observacao'];
    const rows = filteredAndSortedTransactions.map(tx => [
      tx.date,
      `"${tx.description.replace(/"/g, '""')}"`,
      tx.type,
      tx.category,
      tx.subcategory,
      tx.account,
      tx.card || '',
      tx.value,
      tx.paid ? 'Sim' : 'Não',
      tx.paymentMethod,
      tx.month,
      tx.year,
      `"${(tx.observation || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'controle_financeiro_excel.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Inline editing actions
  const startEditing = (tx: Transaction) => {
    setEditingId(tx.id);
    setEditFields(tx);
  };

  const saveEdit = (id: string) => {
    onEditTransaction(id, editFields);
    setEditingId(null);
  };

  // Category list for filters
  const filterCategoryList = useMemo(() => {
    return Array.from(new Set(transactions.map(t => t.category)));
  }, [transactions]);

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Tabela de Lançamentos</h2>
          <p className="text-xs text-slate-400">Gerenciador unificado de entradas, saídas e cartões integrados.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-semibold transition-all"
          >
            <Download className="w-4 h-4" />
            Exportar CSV
          </button>
          <button 
            onClick={() => {
              // Pre-initialize dropdowns
              if (accounts.length > 0) setNewAccount(accounts[0].bank);
              if (cards.length > 0) setNewCard(cards[0].bank);
              const defaultCat = categories.filter(c => c.type === 'Despesa')[0];
              if (defaultCat) {
                setNewCategory(defaultCat.name);
                if (defaultCat.subcategories.length > 0) setNewSubcategory(defaultCat.subcategories[0]);
              }
              setShowAddForm(!showAddForm);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-100 transition-all"
          >
            <Plus className="w-4 h-4" />
            Novo Lançamento
          </button>
        </div>
      </div>

      {/* QUICK ADD TRANS FORM CARD */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-violet-100 rounded-2xl p-6 shadow-md shadow-violet-50/50 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Novo Registro Automatizado</h3>
            <span className="text-xxs text-violet-600 font-bold bg-violet-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
              Autossincronização Ativa
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            
            {/* Tipo */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Tipo</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleTypeChange('Receita')}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl text-center border transition-all ${
                    newType === 'Receita' 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                      : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
                  }`}
                >
                  Receita (+)
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('Despesa')}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl text-center border transition-all ${
                    newType === 'Despesa' 
                      ? 'bg-rose-50 text-rose-700 border-rose-200' 
                      : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
                  }`}
                >
                  Despesa (-)
                </button>
              </div>
            </div>

            {/* Descrição */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Descrição</label>
              <input
                type="text"
                required
                placeholder="Ex: Aluguel, Supermercado..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Valor */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Valor (R$)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Data */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Data de Lançamento</label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Categoria */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Categoria</label>
              <select
                value={newCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              >
                {availableCategories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Subcategoria */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Subcategoria</label>
              <select
                value={newSubcategory}
                onChange={(e) => setNewSubcategory(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              >
                {availableSubcategories.length === 0 ? (
                  <option value="Geral">Geral</option>
                ) : (
                  availableSubcategories.map(sc => (
                    <option key={sc} value={sc}>{sc}</option>
                  ))
                )}
              </select>
            </div>

            {/* Conta de Destino / Origem */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Conta Vinculada</label>
              <select
                value={newAccount}
                onChange={(e) => setNewAccount(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.bank}>{acc.bank}</option>
                ))}
              </select>
            </div>

            {/* Forma de Pagamento */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Forma de Pagamento</label>
              <select
                value={newPaymentMethod}
                onChange={(e) => {
                  setNewPaymentMethod(e.target.value);
                  if (e.target.value !== 'Cartão de Crédito') setNewCard('');
                }}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              >
                <option value="Pix">Pix</option>
                <option value="Transferência">Transferência Bancária</option>
                <option value="Dinheiro">Dinheiro em Espécie</option>
                <option value="Débito Automático">Débito Automático</option>
                {newType === 'Despesa' && (
                  <option value="Cartão de Crédito">Cartão de Crédito</option>
                )}
              </select>
            </div>

            {/* Cartão de Crédito (Conditional) */}
            {newType === 'Despesa' && newPaymentMethod === 'Cartão de Crédito' && (
              <div className="space-y-1">
                <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Cartão Utilizado</label>
                <select
                  value={newCard}
                  onChange={(e) => setNewCard(e.target.value)}
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
                >
                  <option value="">Selecione o Cartão...</option>
                  {cards.map(card => (
                    <option key={card.id} value={card.bank}>{card.name} ({card.bank})</option>
                  ))}
                </select>
              </div>
            )}

            {/* Pago (Sim/Não) */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Status Pago</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewPaid(true)}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl text-center border transition-all ${
                    newPaid 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                      : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
                  }`}
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setNewPaid(false)}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl text-center border transition-all ${
                    !newPaid 
                      ? 'bg-amber-50 text-amber-700 border-amber-200' 
                      : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
                  }`}
                >
                  Não (Agendada)
                </button>
              </div>
            </div>

            {/* Observação */}
            <div className="space-y-1 md:col-span-2 lg:col-span-2">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Observações</label>
              <input
                type="text"
                placeholder="Notas adicionais, número de parcelas..."
                value={newObservation}
                onChange={(e) => setNewObservation(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-100 transition"
            >
              Cadastrar Lançamento
            </button>
          </div>
        </form>
      )}

      {/* SEARCH AND QUICK FILTER CONTROLS */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar lançamentos por descrição, método, categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
          />
        </div>

        {/* Categories, Type Selector */}
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100">
            {(['Todos', 'Receita', 'Despesa'] as const).map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  filterType === type 
                    ? 'bg-white text-slate-800 shadow-sm border border-slate-100' 
                    : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                {type === 'Todos' ? 'Todos' : type === 'Receita' ? 'Receitas' : 'Despesas'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Filtrar Categoria</span>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="text-xs font-semibold bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1.5 text-slate-600 focus:outline-none"
            >
              <option value="Todas">Todas</option>
              {filterCategoryList.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

        </div>

      </div>

      {/* EXCEL-LIKE SPREADSHEET TABLE CARD */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden" id="transactions-spreadsheet-card">
        
        {/* Mobile-Friendly list of transactions (hidden on large screens) */}
        <div className="block lg:hidden divide-y divide-slate-100 animate-fade-in" id="transactions-mobile-list">
          {filteredAndSortedTransactions.length === 0 ? (
            <div className="text-center py-10 text-slate-300 font-semibold text-xs">
              Nenhuma transação encontrada com os filtros selecionados.
            </div>
          ) : (
            filteredAndSortedTransactions.map((tx) => {
              const isEditing = editingId === tx.id;
              return (
                <div key={tx.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${tx.type === 'Receita' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      <span className="text-xs font-semibold text-slate-500">
                        {new Date(tx.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                      </span>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xxs font-bold uppercase tracking-wider ${
                      tx.type === 'Receita' 
                        ? 'bg-emerald-50 text-emerald-700' 
                        : 'bg-rose-50 text-rose-700'
                    }`}>
                      {tx.type === 'Receita' ? 'Entrada' : 'Saída'}
                    </span>
                  </div>

                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <h4 className="font-semibold text-slate-800 text-sm truncate">{tx.description}</h4>
                      <p className="text-xxs text-slate-400">
                        {tx.category} • {tx.subcategory}
                      </p>
                      <p className="text-xxs text-slate-500 font-mono">
                        {tx.account} {tx.card ? `• 💳 ${tx.card}` : ''}
                      </p>
                    </div>
                    <div className="text-right space-y-1 shrink-0">
                      <span className={`text-sm font-bold block ${tx.type === 'Receita' ? 'text-emerald-600' : 'text-slate-800'}`}>
                        {tx.type === 'Receita' ? '+' : '-'} {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(tx.value)}
                      </span>
                      <button
                        onClick={() => onEditTransaction(tx.id, { paid: !tx.paid })}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xxs font-bold ${
                          tx.paid ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}
                        title="Toque para alternar o status de conciliação"
                      >
                        {tx.paid ? 'Conciliado' : 'Pendente'}
                      </button>
                    </div>
                  </div>

                  {tx.observation && (
                    <p className="text-xxs text-slate-400 italic bg-slate-50 p-2 rounded-lg">
                      Obs: {tx.observation}
                    </p>
                  )}

                  {/* Actions Row */}
                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                    {isEditing ? (
                      <div className="flex items-center gap-2 w-full">
                        <p className="text-xxs text-violet-600 font-semibold mr-auto">Edite na tabela (versão desktop)</p>
                        <button 
                          onClick={() => setEditingId(null)}
                          className="p-1 px-2.5 text-xxs font-bold border border-slate-200 rounded-lg text-slate-500 bg-white"
                        >
                          Fechar
                        </button>
                      </div>
                    ) : (
                      <>
                        <button 
                          onClick={() => startEditing(tx)}
                          className="flex items-center gap-1 text-xxs font-semibold text-slate-500 hover:text-violet-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100"
                        >
                          <Edit3 className="w-3 h-3" />
                          Editar
                        </button>
                        <button 
                          onClick={() => {
                            if (confirm('Tem certeza de que deseja excluir este lançamento?')) {
                              onDeleteTransaction(tx.id);
                            }
                          }}
                          className="flex items-center gap-1 text-xxs font-semibold text-rose-500 hover:text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-100"
                        >
                          <Trash2 className="w-3 h-3" />
                          Excluir
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop-Friendly Grid Table (hidden on mobile) */}
        <div className="hidden lg:block overflow-x-auto" id="transactions-desktop-table">
          <table className="w-full border-collapse text-left text-xs font-medium text-slate-600">
            <thead className="bg-slate-50 text-slate-400 uppercase font-bold tracking-wider text-xxs border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5 border-r border-slate-100/50">Data</th>
                <th className="px-5 py-3.5 border-r border-slate-100/50">Descrição</th>
                <th className="px-5 py-3.5 border-r border-slate-100/50 text-center">Tipo</th>
                <th className="px-5 py-3.5 border-r border-slate-100/50">Categoria</th>
                <th className="px-5 py-3.5 border-r border-slate-100/50">Subcategoria</th>
                <th className="px-5 py-3.5 border-r border-slate-100/50">Conta</th>
                <th className="px-5 py-3.5 border-r border-slate-100/50">Cartão</th>
                <th className="px-5 py-3.5 border-r border-slate-100/50">Forma Pagto</th>
                <th className="px-5 py-3.5 border-r border-slate-100/50 text-right">Valor</th>
                <th className="px-5 py-3.5 border-r border-slate-100/50 text-center">Pago</th>
                <th className="px-5 py-3.5 border-r border-slate-100/50">Mês/Ano</th>
                <th className="px-5 py-3.5 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredAndSortedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={12} className="text-center py-10 text-slate-300 font-medium">
                    Nenhuma transação encontrada com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredAndSortedTransactions.map((tx) => {
                  const isEditing = editingId === tx.id;
                  
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                      
                      {/* Date */}
                      <td className="px-5 py-3 border-r border-slate-100/20">
                        {isEditing ? (
                          <input 
                            type="date" 
                            value={editFields.date || ''} 
                            onChange={(e) => setEditFields({ ...editFields, date: e.target.value })}
                            className="p-1 border border-slate-200 rounded text-xs bg-white w-28"
                          />
                        ) : (
                          <span className="font-semibold text-slate-700 whitespace-nowrap">
                            {new Date(tx.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                          </span>
                        )}
                      </td>

                      {/* Description */}
                      <td className="px-5 py-3 border-r border-slate-100/20 max-w-[180px] truncate">
                        {isEditing ? (
                          <input 
                            type="text" 
                            value={editFields.description || ''} 
                            onChange={(e) => setEditFields({ ...editFields, description: e.target.value })}
                            className="p-1 border border-slate-200 rounded text-xs bg-white w-full"
                          />
                        ) : (
                          <div className="space-y-0.5">
                            <span className="text-slate-800 font-semibold block">{tx.description}</span>
                            {tx.observation && <span className="text-xxs text-slate-400 block truncate">{tx.observation}</span>}
                          </div>
                        )}
                      </td>

                      {/* Type Badge */}
                      <td className="px-5 py-3 border-r border-slate-100/20 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xxs font-bold uppercase tracking-wider ${
                          tx.type === 'Receita' 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : 'bg-rose-50 text-rose-700'
                        }`}>
                          {tx.type === 'Receita' ? 'Entrada' : 'Saída'}
                        </span>
                      </td>

                      {/* Category */}
                      <td className="px-5 py-3 border-r border-slate-100/20">
                        {isEditing ? (
                          <input 
                            type="text" 
                            value={editFields.category || ''} 
                            onChange={(e) => setEditFields({ ...editFields, category: e.target.value })}
                            className="p-1 border border-slate-200 rounded text-xs bg-white w-full"
                          />
                        ) : (
                          <span className="text-slate-700 font-medium">{tx.category}</span>
                        )}
                      </td>

                      {/* Subcategory */}
                      <td className="px-5 py-3 border-r border-slate-100/20">
                        {isEditing ? (
                          <input 
                            type="text" 
                            value={editFields.subcategory || ''} 
                            onChange={(e) => setEditFields({ ...editFields, subcategory: e.target.value })}
                            className="p-1 border border-slate-200 rounded text-xs bg-white w-full"
                          />
                        ) : (
                          <span className="text-slate-400 text-xxs font-semibold bg-slate-100 px-1.5 py-0.5 rounded">{tx.subcategory}</span>
                        )}
                      </td>

                      {/* Account */}
                      <td className="px-5 py-3 border-r border-slate-100/20">
                        {isEditing ? (
                          <select 
                            value={editFields.account || ''} 
                            onChange={(e) => setEditFields({ ...editFields, account: e.target.value })}
                            className="p-1 border border-slate-200 rounded text-xs bg-white"
                          >
                            {accounts.map(acc => (
                              <option key={acc.id} value={acc.bank}>{acc.bank}</option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-slate-600 font-medium">{tx.account}</span>
                        )}
                      </td>

                      {/* Credit Card name */}
                      <td className="px-5 py-3 border-r border-slate-100/20">
                        {tx.card ? (
                          <span className="text-violet-600 bg-violet-50 font-bold px-2 py-0.5 rounded text-xxs whitespace-nowrap">
                            💳 {tx.card}
                          </span>
                        ) : (
                          <span className="text-slate-300 italic text-xxs">Nenhum</span>
                        )}
                      </td>

                      {/* Payment Method */}
                      <td className="px-5 py-3 border-r border-slate-100/20 text-slate-500 font-medium">
                        {tx.paymentMethod}
                      </td>

                      {/* Value formatted */}
                      <td className="px-5 py-3 border-r border-slate-100/20 text-right">
                        {isEditing ? (
                          <input 
                            type="number" 
                            step="0.01"
                            value={editFields.value || 0} 
                            onChange={(e) => setEditFields({ ...editFields, value: parseFloat(e.target.value) })}
                            className="p-1 border border-slate-200 rounded text-xs bg-white w-20 text-right"
                          />
                        ) : (
                          <span className={`font-mono font-bold text-xs ${
                            tx.type === 'Receita' ? 'text-emerald-600' : 'text-slate-800'
                          }`}>
                            {tx.type === 'Receita' ? '+' : '-'} {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(tx.value)}
                          </span>
                        )}
                      </td>

                      {/* Paid boolean switch */}
                      <td className="px-5 py-3 border-r border-slate-100/20 text-center">
                        {isEditing ? (
                          <select
                            value={editFields.paid ? 'Sim' : 'Não'}
                            onChange={(e) => setEditFields({ ...editFields, paid: e.target.value === 'Sim' })}
                            className="p-1 border border-slate-200 rounded text-xs bg-white"
                          >
                            <option value="Sim">Sim</option>
                            <option value="Não">Não</option>
                          </select>
                        ) : (
                          <button
                            onClick={() => onEditTransaction(tx.id, { paid: !tx.paid })}
                            className={`px-2 py-1 rounded text-xxs font-bold transition-all ${
                              tx.paid 
                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' 
                                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                            }`}
                            title="Clique para alternar o status de conciliação"
                          >
                            {tx.paid ? 'Conciliado (Sim)' : 'Pendente (Não)'}
                          </button>
                        )}
                      </td>

                      {/* Period month/year */}
                      <td className="px-5 py-3 border-r border-slate-100/20 font-mono text-xxs text-slate-400 font-semibold whitespace-nowrap">
                        {tx.month} / {tx.year}
                      </td>

                      {/* Action buttons */}
                      <td className="px-5 py-3 text-center whitespace-nowrap">
                        {isEditing ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button 
                              onClick={() => saveEdit(tx.id)}
                              className="p-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded transition"
                              title="Salvar"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => setEditingId(null)}
                              className="p-1 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded transition"
                              title="Cancelar"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1.5">
                            <button 
                              onClick={() => startEditing(tx)}
                              className="p-1 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded transition"
                              title="Editar"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => {
                                if (confirm('Tem certeza de que deseja excluir este lançamento?')) {
                                  onDeleteTransaction(tx.id);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                              title="Excluir"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
