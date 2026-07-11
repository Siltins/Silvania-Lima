import React, { useState } from 'react';
import { AppConfig } from '../types';
import { Settings, Save, Check, ShieldAlert, Award } from 'lucide-react';

interface ConfigViewProps {
  config: AppConfig;
  onSaveConfig: (updated: AppConfig) => void;
  onResetData: () => void;
  onClearAllData?: () => void;
}

export default function ConfigView({ config, onSaveConfig, onResetData, onClearAllData }: ConfigViewProps) {
  
  const [username, setUsername] = useState(config.username);
  const [year, setYear] = useState(config.year.toString());
  const [currentMonth, setCurrentMonth] = useState(config.currentMonth);
  const [primaryColor, setPrimaryColor] = useState(config.primaryColor);
  const [currency, setCurrency] = useState(config.currency);
  const [firstDayOfWeek, setFirstDayOfWeek] = useState(config.firstDayOfWeek);
  
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig({
      username,
      year: parseInt(year) || 2026,
      currentMonth,
      primaryColor,
      currency,
      firstDayOfWeek
    });

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 4000);
  };

  const monthsList = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* HEADER */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Preferências do Sistema</h2>
          <p className="text-xs text-slate-400">Configure o nome de exibição, moedas bases, e o período de competência fiscal.</p>
        </div>
      </div>

      {/* CONFIG FORM */}
      <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
        
        {saveSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            Configurações salvas e aplicadas em todas as abas automatizadas!
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Nome do Usuário */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Nome de Perfil do Usuário</label>
            <input
              type="text"
              required
              placeholder="Sérgio Lima"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            />
          </div>

          {/* Moeda Base */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Moeda Corrente</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400"
            >
              <option value="BRL">Real Brasileiro (R$ - BRL)</option>
              <option value="USD">Dólar Americano ($ - USD)</option>
              <option value="EUR">Euro (€ - EUR)</option>
            </select>
          </div>

          {/* Ano Fiscal */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Ano de Competência</label>
            <input
              type="number"
              required
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
            />
          </div>

          {/* Mês Atual de Trabalho */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Mês Vigente do Dashboard</label>
            <select
              value={currentMonth}
              onChange={(e) => setCurrentMonth(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400"
            >
              {monthsList.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Cor Principal */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Cor de Destaque ApexFin</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-10 h-10 border-0 rounded-xl cursor-pointer bg-transparent"
              />
              <input
                type="text"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="flex-1 text-xs font-semibold bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400"
              />
            </div>
          </div>

          {/* Primeiro Dia da Semana */}
          <div className="space-y-1">
            <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Primeiro Dia da Semana</label>
            <select
              value={firstDayOfWeek}
              onChange={(e) => setFirstDayOfWeek(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none"
            >
              <option value="Segunda-feira">Segunda-feira</option>
              <option value="Domingo">Domingo</option>
            </select>
          </div>

        </div>

        <div className="flex justify-end pt-3">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-100 transition"
          >
            <Save className="w-4 h-4" />
            Salvar Preferências
          </button>
        </div>

      </form>

      {/* DANGEROUS RE-INITIALIZE REGION */}
      <div className="bg-rose-50 rounded-2xl border border-rose-100 p-6 space-y-6">
        <div className="flex gap-3 items-start">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-rose-950">Área Crítica: Reinicializar ou Limpar Dados</h3>
            <p className="text-xxs text-rose-700 leading-relaxed">
              Gerencie a redefinição de dados do seu painel. Você pode restaurar os dados fictícios de demonstração ou limpar tudo completamente para começar a usar de verdade com seus dados pessoais.
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Option 1: Restore Demo Data */}
          <div className="p-4 bg-white/70 border border-rose-100 rounded-xl space-y-3 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-slate-800">1. Restaurar Demonstração</h4>
              <p className="text-[10px] text-slate-500 leading-normal mt-1">
                Substitui todo o banco de dados atual pelas transações, contas e metas fictícias de demonstração da ApexFin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (confirm('ATENÇÃO: Você deseja apagar todas as modificações e restaurar os dados originais de demonstração? Esta ação é irreversível.')) {
                  onResetData();
                  alert('Plataforma redefinida para os padrões de demonstração com sucesso!');
                }
              }}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
            >
              Restaurar Demonstração
            </button>
          </div>

          {/* Option 2: Clean slate / Wipe all */}
          <div className="p-4 bg-white/70 border border-rose-100 rounded-xl space-y-3 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-rose-800">2. Começar do Zero (Zerar Tudo)</h4>
              <p className="text-[10px] text-slate-500 leading-normal mt-1">
                Apaga 100% dos lançamentos, contas bancárias, cartões, investimentos e metas financeiras definitivamente, limpando o sistema para uso real.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (confirm('ATENÇÃO EXTREMA: Esta ação irá apagar definitivamente TODOS os seus lançamentos, cartões, contas bancárias e investimentos, deixando o sistema totalmente limpo e zerado para uso real. Confirma que deseja apagar tudo?')) {
                  if (onClearAllData) {
                    onClearAllData();
                    alert('Todos os dados foram zerados com sucesso! Comece cadastrando suas contas e cartões reais.');
                  }
                }
              }}
              className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-100 transition"
            >
              Zerar Todos os Dados
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
