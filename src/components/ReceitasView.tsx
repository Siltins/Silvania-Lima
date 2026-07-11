import React, { useState, useMemo } from 'react';
import { Category, BankAccount, Transaction } from '../types';
import { TrendingUp, Plus, Check, AlertCircle } from 'lucide-react';

interface ReceitasViewProps {
  categories: Category[];
  accounts: BankAccount[];
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'month' | 'year'>) => void;
}

export default function ReceitasView({ categories, accounts, onAddTransaction }: ReceitasViewProps) {
  
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [origin, setOrigin] = useState('');
  const [category, setCategory] = useState('');
  const [value, setValue] = useState('');
  const [account, setAccount] = useState('');
  const [recurrent, setRecurrent] = useState(false);
  const [observation, setObservation] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  const availableCategories = useMemo(() => {
    return categories.filter(c => c.type === 'Receita');
  }, [categories]);

  // Set default state when dropdowns load
  React.useEffect(() => {
    if (availableCategories.length > 0 && !category) {
      setCategory(availableCategories[0].name);
    }
    if (accounts.length > 0 && !account) {
      setAccount(accounts[0].bank);
    }
  }, [availableCategories, accounts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin.trim() || !value || parseFloat(value) <= 0) {
      alert('Por favor, preencha todos os campos obrigatórios corretamente.');
      return;
    }

    onAddTransaction({
      date,
      description: origin,
      type: 'Receita',
      category: category || availableCategories[0]?.name || 'Outros',
      subcategory: 'Único',
      account: account || accounts[0]?.bank || 'Banco Itaú',
      value: parseFloat(value),
      paid: true, // Incomes are usually paid on receipt
      paymentMethod: 'Transferência',
      observation: `Recorrente: ${recurrent ? 'Sim' : 'Não'}. ${observation}`
    });

    // Reset Form
    setOrigin('');
    setValue('');
    setObservation('');
    setRecurrent(false);
    setSuccessMsg(true);

    setTimeout(() => {
      setSuccessMsg(false);
    }, 4000);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* HEADER */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
          <TrendingUp className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Formulário de Receitas</h2>
          <p className="text-xs text-slate-400">Lance entradas, salários, dividendos ou freelancers de forma simplificada.</p>
        </div>
      </div>

      {/* FORM CARD */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
        
        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            Receita cadastrada com sucesso! Saldo e patrimônio atualizados.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Data */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Data de Recebimento</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            />
          </div>

          {/* Origem */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Origem / Descrição</label>
            <input
              type="text"
              required
              placeholder="Ex: Salário Mensal, Freelance UX..."
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            />
          </div>

          {/* Categoria */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400"
            >
              {availableCategories.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Valor */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Valor Líquido (R$)</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            />
          </div>

          {/* Conta Bancária */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Conta de Depósito</label>
            <select
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400"
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.bank}>{acc.bank} ({formatCurrency(acc.currentBalance)})</option>
              ))}
            </select>
          </div>

          {/* Recorrente Switch */}
          <div className="space-y-1 flex flex-col justify-center">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider mb-1">Entrada Recorrente?</label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={recurrent}
                onChange={(e) => setRecurrent(e.target.checked)}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
              <span className="ml-3 text-xs font-medium text-slate-600">{recurrent ? 'Sim, mensalmente' : 'Não, entrada única'}</span>
            </label>
          </div>

          {/* Observação */}
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Observação</label>
            <textarea
              placeholder="Notas adicionais sobre o recebimento..."
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              rows={3}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white resize-none"
            />
          </div>

        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-100 transition"
          >
            <Plus className="w-4 h-4" />
            Cadastrar Receita
          </button>
        </div>

      </form>

      {/* SPREADSHEET DETAILED CALCULATION HELPER */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex gap-4 items-start">
        <AlertCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-800 font-sans">Cadastrar Receita</h4>
          <p className="text-xxs text-slate-500 leading-relaxed">
            Ao preencher este formulário, a receita é incluída automaticamente na planilha central de lançamentos. O saldo do banco selecionado para depósito é atualizado imediatamente. Os gráficos consolidados e KPIs do Dashboard também refletirão o novo valor de forma automática.
          </p>
        </div>
      </div>

    </div>
  );
}
