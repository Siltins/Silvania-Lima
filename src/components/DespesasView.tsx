import React, { useState, useMemo } from 'react';
import { Category, BankAccount, CreditCard, Transaction } from '../types';
import { TrendingDown, Plus, Check, AlertCircle } from 'lucide-react';

interface DespesasViewProps {
  categories: Category[];
  accounts: BankAccount[];
  cards: CreditCard[];
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'month' | 'year'>) => void;
}

export default function DespesasView({ 
  categories, 
  accounts, 
  cards, 
  onAddTransaction 
}: DespesasViewProps) {
  
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [value, setValue] = useState('');
  const [account, setAccount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const [card, setCard] = useState('');
  const [paid, setPaid] = useState(true);
  const [parcelado, setParcelado] = useState(false);
  const [numParcels, setNumParcels] = useState('1');
  const [observation, setObservation] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  const availableCategories = useMemo(() => {
    return categories.filter(c => c.type === 'Despesa');
  }, [categories]);

  const availableSubcategories = useMemo(() => {
    const found = categories.find(c => c.name === category);
    return found ? found.subcategories : [];
  }, [categories, category]);

  // Set default state when dropdowns load
  React.useEffect(() => {
    if (availableCategories.length > 0 && !category) {
      setCategory(availableCategories[0].name);
    }
    if (accounts.length > 0 && !account) {
      setAccount(accounts[0].bank);
    }
    if (cards.length > 0 && !card) {
      setCard(cards[0].bank);
    }
  }, [availableCategories, accounts, cards]);

  const handleCategoryChange = (catName: string) => {
    setCategory(catName);
    const found = categories.find(c => c.name === catName);
    if (found && found.subcategories.length > 0) {
      setSubcategory(found.subcategories[0]);
    } else {
      setSubcategory('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !value || parseFloat(value) <= 0) {
      alert('Por favor, preencha a descrição e o valor da despesa.');
      return;
    }

    const finalVal = parseFloat(value);
    const finalObservation = `Parcelado: ${parcelado ? `Sim (${numParcels}x)` : 'Não'}. ${observation}`;

    onAddTransaction({
      date,
      description,
      type: 'Despesa',
      category: category || availableCategories[0]?.name || 'Outros',
      subcategory: subcategory || availableSubcategories[0] || 'Geral',
      account: account || accounts[0]?.bank || 'Banco Itaú',
      card: paymentMethod === 'Cartão de Crédito' ? (card || cards[0]?.bank) : undefined,
      value: finalVal,
      paid: paymentMethod === 'Cartão de Crédito' ? false : paid, // Credit card transactions are typically marked unpaid until invoice is paid
      paymentMethod,
      observation: finalObservation
    });

    // Reset Form
    setDescription('');
    setValue('');
    setObservation('');
    setParcelado(false);
    setNumParcels('1');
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
        <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
          <TrendingDown className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Formulário de Despesas</h2>
          <p className="text-xs text-slate-400">Registre saídas de caixa, boletos, contas fixas ou parcelamentos em cartões.</p>
        </div>
      </div>

      {/* FORM CARD */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
        
        {successMsg && (
          <div className="p-3 bg-rose-50 border border-rose-100 text-rose-800 text-xs font-semibold rounded-xl flex items-center gap-2">
            <Check className="w-4 h-4 text-rose-600" />
            Despesa cadastrada com sucesso! Contas, faturas e limites atualizados automaticamente.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Data */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Data de Competência</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            />
          </div>

          {/* Descrição */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Descrição / Estabelecimento</label>
            <input
              type="text"
              required
              placeholder="Ex: Supermercado Carrefour, Conta de Luz..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            />
          </div>

          {/* Categoria */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Categoria</label>
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400"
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
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400"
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

          {/* Valor */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Valor do Gasto (R$)</label>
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

          {/* Forma de Pagamento */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Forma de Pagamento</label>
            <select
              value={paymentMethod}
              onChange={(e) => {
                setPaymentMethod(e.target.value);
                if (e.target.value === 'Cartão de Crédito') {
                  setPaid(false);
                }
              }}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400"
            >
              <option value="Pix">Pix</option>
              <option value="Transferência">TED / DOC</option>
              <option value="Dinheiro">Dinheiro Físico</option>
              <option value="Débito Automático">Débito Automático</option>
              <option value="Cartão de Crédito">Cartão de Crédito</option>
            </select>
          </div>

          {/* Conta Bancária */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Conta Vinculada</label>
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

          {/* Cartão de Crédito (Conditional) */}
          {paymentMethod === 'Cartão de Crédito' ? (
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Cartão de Crédito</label>
              <select
                value={card}
                onChange={(e) => setCard(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 animate-fade-in"
              >
                {cards.map(c => (
                  <option key={c.id} value={c.bank}>{c.name} ({c.bank})</option>
                ))}
              </select>
            </div>
          ) : (
            /* Paid status switch (Only if not card) */
            <div className="space-y-1 flex flex-col justify-center">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider mb-1">Gasto Liquidado / Pago?</label>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={paid}
                  onChange={(e) => setPaid(e.target.checked)}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
                <span className="ml-3 text-xs font-medium text-slate-600">{paid ? 'Sim, já quitado' : 'Não, despesa agendada'}</span>
              </label>
            </div>
          )}

          {/* Parcelamento Switch */}
          <div className="space-y-1 flex flex-col justify-center">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider mb-1">Compra Parcelada?</label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={parcelado}
                onChange={(e) => setParcelado(e.target.checked)}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
              <span className="ml-3 text-xs font-medium text-slate-600">{parcelado ? 'Sim, parcelado' : 'Não, à vista'}</span>
            </label>
          </div>

          {/* Número de parcelas (Conditional) */}
          {parcelado && (
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Número de Parcelas</label>
              <input
                type="number"
                min="1"
                max="48"
                required
                value={numParcels}
                onChange={(e) => setNumParcels(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>
          )}

          {/* Observações */}
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Observações / Notas</label>
            <textarea
              placeholder="Ex: número do boleto, garantia, parcelas, tags adicionais..."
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
            className="flex items-center gap-2 px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-rose-100 transition animate-fade-in"
          >
            <Plus className="w-4 h-4" />
            Cadastrar Despesa
          </button>
        </div>

      </form>

      {/* SPREADSHEET DETAILED CALCULATION HELPER */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex gap-4 items-start">
        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-800 font-sans">Cadastrar Despesa</h4>
          <p className="text-xxs text-slate-500 leading-relaxed">
            Ao confirmar o lançamento, a despesa é indexada instantaneamente na planilha mestre. Caso tenha sido paga em <strong>Cartão de Crédito</strong>, ela será integrada na fatura do mês correspondente e o limite de crédito disponível do cartão sofrerá abatimento imediato, preservando a automação total exigida pela plataforma ApexFin.
          </p>
        </div>
      </div>

    </div>
  );
}
