import React, { useState } from 'react';
import { CreditCard, Transaction } from '../types';
import { Plus, Trash2, CreditCard as CardIcon, Eye, AlertCircle, RefreshCw } from 'lucide-react';

interface CardsViewProps {
  cards: CreditCard[];
  transactions: Transaction[];
  onAddCard: (card: Omit<CreditCard, 'id' | 'availableLimit'>) => void;
  onDeleteCard: (id: string) => void;
  onUpdateLimit: (id: string, limit: number) => void;
}

export default function CardsView({ 
  cards, 
  transactions, 
  onAddCard, 
  onDeleteCard,
  onUpdateLimit
}: CardsViewProps) {
  
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form fields
  const [bank, setBank] = useState('');
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('');
  const [bestDay, setBestDay] = useState('10');
  const [dueDay, setDueDay] = useState('17');
  const [brand, setBrand] = useState('Visa');
  const [color, setColor] = useState('#0F2C59');
  const [status, setStatus] = useState<'Ativo' | 'Inativo'>('Ativo');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bank.trim() || !name.trim() || !limit) {
      alert('Por favor, preencha o banco, nome do cartão e limite.');
      return;
    }

    onAddCard({
      bank,
      name,
      limit: parseFloat(limit),
      bestDay: parseInt(bestDay),
      dueDay: parseInt(dueDay),
      brand,
      color,
      status
    });

    setBank('');
    setName('');
    setLimit('');
    setShowAddForm(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Cartões de Crédito</h2>
          <p className="text-xs text-slate-400">Gerencie limites de crédito, datas de vencimento e melhores dias para compras inteligentes.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-100 transition-all self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Novo Cartão de Crédito
        </button>
      </div>

      {/* ADD CARD FORM */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-violet-100 rounded-2xl p-6 shadow-md shadow-violet-50/50 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Cadastrar Novo Cartão</h3>
            <span className="text-xxs text-violet-600 font-bold bg-violet-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
              Cálculo Automático de Limite Disponível
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Banco */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Instituição / Banco</label>
              <input
                type="text"
                required
                placeholder="Ex: Nubank, Itaú, XP..."
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Nome do Cartão */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Nome Personalizado do Cartão</label>
              <input
                type="text"
                required
                placeholder="Ex: Visa Infinite Premium, Black..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Limite Total */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Limite Total de Crédito (R$)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Bandeira */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Bandeira</label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              >
                <option value="Visa">Visa</option>
                <option value="Mastercard">Mastercard</option>
                <option value="Elo">Elo</option>
                <option value="American Express">American Express</option>
                <option value="Outra">Outra</option>
              </select>
            </div>

            {/* Melhor dia de compra */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Melhor Dia de Compra</label>
              <input
                type="number"
                min="1"
                max="31"
                required
                value={bestDay}
                onChange={(e) => setBestDay(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Vencimento da fatura */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Dia do Vencimento</label>
              <input
                type="number"
                min="1"
                max="31"
                required
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Cor do Cartão */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Cor do Cartão</label>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full h-10 border-0 rounded-xl cursor-pointer bg-transparent"
              />
            </div>

            {/* Status */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              >
                <option value="Ativo">Ativo</option>
                <option value="Inativo">Inativo</option>
              </select>
            </div>

          </div>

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
              Salvar Cartão de Crédito
            </button>
          </div>
        </form>
      )}

      {/* CREDIT CARDS DISPLAY GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => {
          
          // Calculate used limit dynamically from outstanding transactions
          const outstandingSpent = transactions
            .filter(t => t.type === 'Despesa' && t.paymentMethod === 'Cartão de Crédito' && t.card === card.bank)
            .reduce((sum, t) => sum + t.value, 0);

          const dynamicAvailableLimit = Math.max(0, card.limit - outstandingSpent);
          const limitUsedPct = (outstandingSpent / card.limit) * 100;

          return (
            <div 
              key={card.id} 
              className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col justify-between h-64 relative overflow-hidden"
            >
              
              {/* Visual Simulated Credit Card Overlay */}
              <div 
                className="absolute right-0 top-0 w-32 h-32 rounded-full opacity-5 pointer-events-none"
                style={{ backgroundColor: card.color }}
              />

              <div className="space-y-4">
                
                {/* Brand and Status */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div 
                      className="w-10 h-7 rounded-md flex items-center justify-center text-white text-[10px] font-bold shadow-sm"
                      style={{ backgroundColor: card.color }}
                    >
                      {card.brand.slice(0, 4).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">{card.name}</h3>
                      <p className="text-xxs text-slate-400 font-semibold">{card.bank}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xxs font-bold uppercase tracking-wider ${
                    card.status === 'Ativo' ? 'bg-violet-50 text-violet-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {card.status}
                  </span>
                </div>

                {/* Best Day and Due Day indicators */}
                <div className="grid grid-cols-2 gap-2 text-xxs bg-slate-50 p-2.5 rounded-xl border border-slate-100/50">
                  <div>
                    <span className="text-slate-400 font-bold block">Melhor Compra</span>
                    <strong className="text-slate-700 font-mono text-xs">Dia {card.bestDay}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block">Vencimento Fatura</span>
                    <strong className="text-slate-700 font-mono text-xs">Dia {card.dueDay}</strong>
                  </div>
                </div>

              </div>

              {/* Progress and Limits */}
              <div className="space-y-2.5 pt-4 border-t border-slate-50">
                <div className="flex justify-between text-xxs">
                  <span className="font-semibold text-slate-400">Limite Consumido</span>
                  <span className="font-mono font-bold text-slate-800">
                    {formatCurrency(outstandingSpent)} / {formatCurrency(card.limit)}
                  </span>
                </div>
                
                {/* Horizontal progress bar */}
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${Math.min(limitUsedPct, 100)}%`,
                      backgroundColor: limitUsedPct > 80 ? '#EF4444' : card.color
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block tracking-wider">Disponível</span>
                    <span className="text-sm font-bold text-emerald-600 block tracking-tight">
                      {formatCurrency(dynamicAvailableLimit)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        const newLimit = prompt(`Definir novo limite de crédito para ${card.name}? (Valor atual: ${card.limit})`, card.limit.toString());
                        if (newLimit !== null && !isNaN(parseFloat(newLimit))) {
                          onUpdateLimit(card.id, parseFloat(newLimit));
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-violet-600 hover:bg-slate-50 rounded-xl transition border border-transparent hover:border-slate-100"
                      title="Atualizar Limite"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Excluir cartão ${card.name}? Isso não removerá compras já associadas a ele, mas o cartão deixará de constar no cadastro.`)) {
                          onDeleteCard(card.id);
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded-xl transition border border-transparent hover:border-slate-100"
                      title="Remover Cartão"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          );
        })}
      </div>

      {/* SPREADSHEET DETAILED CALCULATION HELPER */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex gap-4 items-start">
        <AlertCircle className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-800">Sincronização de Compras e Limites em Cartões</h4>
          <p className="text-xxs text-slate-500 leading-relaxed">
            Ao lançar qualquer despesa com forma de pagamento <strong>Cartão de Crédito</strong> no sistema, a planilha calcula e reduz o limite disponível correspondente automaticamente. O valor é consolidado na fatura mensal do cartão até ser conciliado ou liquidado na aba de Faturas.
          </p>
        </div>
      </div>

    </div>
  );
}
