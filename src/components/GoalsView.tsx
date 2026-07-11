import React, { useState } from 'react';
import { Goal } from '../types';
import { Plus, Trash2, Target, Calendar, CheckCircle, RefreshCw, AlertCircle } from 'lucide-react';

interface GoalsViewProps {
  goals: Goal[];
  onAddGoal: (goal: Omit<Goal, 'id' | 'progress' | 'status'>) => void;
  onDeleteGoal: (id: string) => void;
  onUpdateProgress: (id: string, currentValue: number) => void;
}

export default function GoalsView({
  goals,
  onAddGoal,
  onDeleteGoal,
  onUpdateProgress
}: GoalsViewProps) {
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [objective, setObjective] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [deadline, setDeadline] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!objective.trim() || !targetValue || !currentValue) {
      alert('Por favor, preencha o objetivo, valor desejado e valor atual.');
      return;
    }

    onAddGoal({
      objective,
      targetValue: parseFloat(targetValue),
      currentValue: parseFloat(currentValue),
      deadline
    });

    setObjective('');
    setTargetValue('');
    setCurrentValue('');
    setShowAddForm(false);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Metas e Objetivos Financeiros</h2>
          <p className="text-xs text-slate-400">Trace metas de poupança para sonhos, reservas ou aquisições e acompanhe seu progresso automaticamente.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-100 transition-all self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Novo Objetivo / Meta
        </button>
      </div>

      {/* ADD GOAL FORM */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-violet-100 rounded-2xl p-6 shadow-md shadow-violet-50/50 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Cadastrar Nova Meta</h3>
            <span className="text-xxs text-violet-600 font-bold bg-violet-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
              Barra de Progresso Dinâmica
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Objetivo */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Objetivo / Sonho</label>
              <input
                type="text"
                required
                placeholder="Ex: Reserva de Emergência, Viagem Chile, Casa..."
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Valor Desejado */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Valor Alvo Desejado (R$)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Valor Atual */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Valor Já Economizado (R$)</label>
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

            {/* Prazo final */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Prazo Alvo / Data Limite</label>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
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
              Salvar Objetivo
            </button>
          </div>
        </form>
      )}

      {/* GOALS CARD GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {goals.map((g) => {
          const progress = Math.min(100, Math.max(0, (g.currentValue / g.targetValue) * 100));
          
          let statusColor = 'bg-violet-600';
          let statusText = 'Em progresso';
          let statusBadgeClass = 'bg-violet-50 text-violet-700';

          if (progress >= 100) {
            statusColor = 'bg-emerald-500';
            statusText = 'Atingida 🎉';
            statusBadgeClass = 'bg-emerald-50 text-emerald-700';
          } else if (progress < 15) {
            statusColor = 'bg-rose-500';
            statusText = 'Fase Crítica';
            statusBadgeClass = 'bg-rose-50 text-rose-700';
          }

          return (
            <div 
              key={g.id} 
              className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-56"
            >
              <div className="space-y-4">
                
                {/* Header of Goal Card */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-violet-50 text-violet-600 rounded-xl">
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-800 leading-tight">{g.objective}</h3>
                      <p className="text-xxs text-slate-400 font-semibold flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        Meta até {new Date(g.deadline).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xxs font-bold uppercase tracking-wider ${statusBadgeClass}`}>
                    {statusText}
                  </span>
                </div>

                {/* Progress Numbers */}
                <div className="grid grid-cols-2 gap-2 text-xxs">
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider block">Acumulado</span>
                    <strong className="text-slate-800 text-sm font-bold block">{formatCurrency(g.currentValue)}</strong>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 font-bold uppercase tracking-wider block">Alvo Desejado</span>
                    <strong className="text-slate-800 text-sm font-bold block">{formatCurrency(g.targetValue)}</strong>
                  </div>
                </div>

              </div>

              {/* Progress Bar & Actions */}
              <div className="space-y-2.5 pt-4 border-t border-slate-50">
                <div className="flex justify-between items-center text-xxs">
                  <span className="font-bold text-slate-400 uppercase tracking-wider">Porcentagem Concluída</span>
                  <span className="font-mono font-bold text-slate-700 text-xs">{progress.toFixed(1)}%</span>
                </div>
                
                <div className="flex items-center gap-4">
                  {/* Progress bar container */}
                  <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500`}
                      style={{ 
                        width: `${progress}%`,
                        backgroundColor: progress >= 100 ? '#10B981' : progress < 15 ? '#EF4444' : '#6F3DFF'
                      }}
                    />
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        const newVal = prompt(`Atualizar o Valor Acumulado economizado para ${g.objective}? (Valor atual: ${g.currentValue})`, g.currentValue.toString());
                        if (newVal !== null && !isNaN(parseFloat(newVal))) {
                          onUpdateProgress(g.id, parseFloat(newVal));
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-violet-600 hover:bg-slate-50 rounded transition"
                      title="Atualizar Saldo da Meta"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Remover objetivo ${g.objective}?`)) {
                          onDeleteGoal(g.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded transition"
                      title="Excluir Objetivo"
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

    </div>
  );
}
