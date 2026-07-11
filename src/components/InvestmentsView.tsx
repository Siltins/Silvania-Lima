import React, { useState, useMemo } from 'react';
import { Investment } from '../types';
import { Plus, Trash2, LineChart, TrendingUp, TrendingDown, RefreshCw, Landmark, AlertCircle } from 'lucide-react';

interface InvestmentsViewProps {
  investments: Investment[];
  onAddInvestment: (inv: Omit<Investment, 'id'>) => void;
  onDeleteInvestment: (id: string) => void;
  onUpdateValue: (id: string, currentValue: number) => void;
}

export default function InvestmentsView({
  investments,
  onAddInvestment,
  onDeleteInvestment,
  onUpdateValue
}: InvestmentsViewProps) {
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [type, setType] = useState('Renda Fixa CDB');
  const [institution, setInstitution] = useState('');
  const [appliedValue, setAppliedValue] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [observation, setObservation] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution.trim() || !appliedValue || !currentValue) {
      alert('Por favor, preencha a instituição, valor aplicado e valor atual.');
      return;
    }

    const appVal = parseFloat(appliedValue);
    const currVal = parseFloat(currentValue);
    const yieldPercent = ((currVal - appVal) / appVal) * 100;

    onAddInvestment({
      type,
      institution,
      appliedValue: appVal,
      currentValue: currVal,
      yieldPercent,
      date,
      observation
    });

    setInstitution('');
    setAppliedValue('');
    setCurrentValue('');
    setObservation('');
    setShowAddForm(false);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Stats
  const stats = useMemo(() => {
    const applied = investments.reduce((sum, i) => sum + i.appliedValue, 0);
    const current = investments.reduce((sum, i) => sum + i.currentValue, 0);
    const totalProfit = current - applied;
    const profitPct = applied > 0 ? (totalProfit / applied) * 100 : 0;

    return { applied, current, totalProfit, profitPct };
  }, [investments]);

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Portfólio de Investimentos</h2>
          <p className="text-xs text-slate-400">Controle suas alocações em Renda Fixa, Fundos Imobiliários e Ações de forma integrada.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-100 transition-all self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Novo Aporte / Investimento
        </button>
      </div>

      {/* QUICK METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Total Aplicado */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider block">Total Aplicado</span>
            <span className="text-lg font-bold text-slate-800 block">{formatCurrency(stats.applied)}</span>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
            <Landmark className="w-5 h-5" />
          </div>
        </div>

        {/* Valor de Mercado Atual */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider block">Valor Atualizado</span>
            <span className="text-lg font-bold text-violet-600 block">{formatCurrency(stats.current)}</span>
          </div>
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
            <LineChart className="w-5 h-5" />
          </div>
        </div>

        {/* Lucratividade Consolidada */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider block">Rendimento Líquido</span>
            <div className="flex items-baseline gap-1.5">
              <span className={`text-lg font-bold ${stats.totalProfit >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                {formatCurrency(stats.totalProfit)}
              </span>
              <span className={`text-xxs font-bold ${stats.totalProfit >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                ({stats.profitPct >= 0 ? '+' : ''}{stats.profitPct.toFixed(2)}%)
              </span>
            </div>
          </div>
          <div className={`p-3 rounded-xl ${stats.totalProfit >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'}`}>
            {stats.totalProfit >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
          </div>
        </div>

      </div>

      {/* ADD INVESTMENT FORM */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-violet-100 rounded-2xl p-6 shadow-md shadow-violet-50/50 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Registrar Novo Ativo</h3>
            <span className="text-xxs text-violet-600 font-bold bg-violet-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
              Análise de Rentabilidade Automática
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Tipo de Ativo */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Tipo de Ativo</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              >
                <option value="Renda Fixa CDB">Renda Fixa CDB</option>
                <option value="Tesouro Direto">Tesouro Direto</option>
                <option value="Fundos Imobiliários">Fundos Imobiliários (FIIs)</option>
                <option value="Ações Brasil">Ações (B3)</option>
                <option value="Previdência Privada">Previdência Privada</option>
                <option value="Criptoativos">Criptoativos</option>
                <option value="Outros">Outros</option>
              </select>
            </div>

            {/* Instituição */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Instituição / Corretora</label>
              <input
                type="text"
                required
                placeholder="Ex: XP Investimentos, Nu Invest, Inter..."
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Valor Aplicado */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Valor Aplicado (Aporte) (R$)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={appliedValue}
                onChange={(e) => setAppliedValue(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Valor Atual */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Valor Atual de Mercado (R$)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Data do aporte */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Data do Aporte</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Observações */}
            <div className="space-y-1 md:col-span-2 lg:col-span-3">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Notas / Observação</label>
              <input
                type="text"
                placeholder="Ex: Vencimento em 2029, indexado ao IPCA+6%..."
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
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
              Salvar Investimento
            </button>
          </div>
        </form>
      )}

      {/* INVESTMENTS LIST TABLE */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden" id="investments-spreadsheet-card">
        
        {/* Mobile-Friendly list of investments (hidden on large screens) */}
        <div className="block lg:hidden divide-y divide-slate-100" id="investments-mobile-list">
          {investments.length === 0 ? (
            <div className="text-center py-10 text-slate-300 font-semibold text-xs">
              Nenhum investimento cadastrado. Adicione seus ativos para compor seu patrimônio líquido.
            </div>
          ) : (
            investments.map((inv) => {
              const profit = inv.currentValue - inv.appliedValue;
              const profitPct = inv.appliedValue > 0 ? (profit / inv.appliedValue) * 100 : 0;
              return (
                <div key={inv.id} className="p-4 space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-sm">
                      {inv.type}
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xxs font-bold uppercase tracking-wider ${
                      profit >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {profit >= 0 ? '+' : ''}{profitPct.toFixed(2)}%
                    </span>
                  </div>

                  <div className="flex justify-between items-end gap-4">
                    <div className="space-y-0.5">
                      <p className="text-xxs text-slate-500">Instituição/Corretora: <strong className="text-slate-700 font-semibold">{inv.institution}</strong></p>
                      <p className="text-xxs text-slate-500">Data Aporte: <strong className="text-slate-700 font-semibold">{new Date(inv.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</strong></p>
                      {inv.observation && <p className="text-xxs text-slate-400 italic">Nota: {inv.observation}</p>}
                    </div>
                    <div className="text-right space-y-1">
                      <p className="text-xxs text-slate-500">Aplicado: <strong className="text-slate-700 font-semibold">{formatCurrency(inv.appliedValue)}</strong></p>
                      <p className="text-sm font-bold text-violet-600">{formatCurrency(inv.currentValue)}</p>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        const newVal = prompt(`Atualizar o Valor Atual de mercado para ${inv.type}?`, inv.currentValue.toString());
                        if (newVal !== null && !isNaN(parseFloat(newVal))) {
                          onUpdateValue(inv.id, parseFloat(newVal));
                        }
                      }}
                      className="flex items-center gap-1 text-xxs font-semibold text-slate-500 hover:text-violet-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Atualizar Valor
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Excluir o investimento em ${inv.type}?`)) {
                          onDeleteInvestment(inv.id);
                        }
                      }}
                      className="flex items-center gap-1 text-xxs font-semibold text-rose-500 hover:text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-100"
                    >
                      <Trash2 className="w-3 h-3" />
                      Excluir
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop-Friendly Table (hidden on mobile) */}
        <div className="hidden lg:block overflow-x-auto" id="investments-desktop-table">
          <table className="w-full border-collapse text-left text-xs font-medium text-slate-600">
            <thead className="bg-slate-50 text-slate-400 uppercase font-bold tracking-wider text-xxs border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Tipo de Ativo</th>
                <th className="px-6 py-4">Corretora / Banco</th>
                <th className="px-6 py-4 text-right">Valor Aplicado</th>
                <th className="px-6 py-4 text-right">Valor Atual</th>
                <th className="px-6 py-4 text-center">Rentabilidade</th>
                <th className="px-6 py-4">Data Aporte</th>
                <th className="px-6 py-4">Observações</th>
                <th className="px-6 py-4 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
              {investments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-300 font-medium">
                    Nenhum investimento cadastrado. Adicione seus ativos para compor seu patrimônio líquido.
                  </td>
                </tr>
              ) : (
                investments.map((inv) => {
                  const profit = inv.currentValue - inv.appliedValue;
                  const profitPct = inv.appliedValue > 0 ? (profit / inv.appliedValue) * 100 : 0;

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-slate-800 font-bold">{inv.type}</td>
                      <td className="px-6 py-4 text-slate-500">{inv.institution}</td>
                      <td className="px-6 py-4 text-right font-mono text-slate-500">{formatCurrency(inv.appliedValue)}</td>
                      <td className="px-6 py-4 text-right font-mono text-violet-600 font-bold">{formatCurrency(inv.currentValue)}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xxs font-bold uppercase tracking-wider ${
                          profit >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {profit >= 0 ? '+' : ''}{profitPct.toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 font-mono text-xxs">{new Date(inv.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                      <td className="px-6 py-4 text-slate-400 text-xxs truncate max-w-[180px] font-medium" title={inv.observation}>
                        {inv.observation || '-'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => {
                              const newVal = prompt(`Atualizar o Valor Atual de mercado para ${inv.type}?`, inv.currentValue.toString());
                              if (newVal !== null && !isNaN(parseFloat(newVal))) {
                                onUpdateValue(inv.id, parseFloat(newVal));
                              }
                            }}
                            className="p-1 text-slate-400 hover:text-violet-600 hover:bg-slate-50 rounded transition"
                            title="Atualizar Cotação / Valor"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Excluir o investimento em ${inv.type}?`)) {
                                onDeleteInvestment(inv.id);
                              }
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded transition"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* HELPER BOX */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex gap-4 items-start">
        <AlertCircle className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-800">Atualização do Patrimônio Líquido</h4>
          <p className="text-xxs text-slate-500 leading-relaxed">
            Os investimentos inseridos nesta aba são consolidados automaticamente no cálculo de <strong>Patrimônio Líquido</strong> do Dashboard principal. Para atualizar as cotações ou rendimentos acumulados, clique no ícone de sincronização na tabela para editar o <strong>Valor Atual de Mercado</strong>.
          </p>
        </div>
      </div>

    </div>
  );
}
