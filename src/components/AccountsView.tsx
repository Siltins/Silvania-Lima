import React, { useState } from 'react';
import { BankAccount } from '../types';
import { Plus, Wallet, Trash2, CheckCircle2, RefreshCw, Landmark, AlertCircle } from 'lucide-react';

interface AccountsViewProps {
  accounts: BankAccount[];
  onAddAccount: (account: Omit<BankAccount, 'id' | 'currentBalance'>) => void;
  onDeleteAccount: (id: string) => void;
  onUpdateInitialBalance: (id: string, value: number) => void;
}

export default function AccountsView({ 
  accounts, 
  onAddAccount, 
  onDeleteAccount,
  onUpdateInitialBalance
}: AccountsViewProps) {
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [bank, setBank] = useState('');
  const [agency, setAgency] = useState('');
  const [number, setNumber] = useState('');
  const [type, setType] = useState<'Corrente' | 'Poupança' | 'Investimento' | 'Outros'>('Corrente');
  const [initialBalance, setInitialBalance] = useState('');
  const [color, setColor] = useState('#6F3DFF'); // Default purple
  const [status, setStatus] = useState<'Ativo' | 'Inativo'>('Ativo');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bank.trim() || !number.trim()) {
      alert('Por favor, preencha o nome do banco e o número da conta.');
      return;
    }

    onAddAccount({
      bank,
      agency,
      number,
      type,
      initialBalance: parseFloat(initialBalance) || 0,
      color,
      status
    });

    // Reset Form
    setBank('');
    setAgency('');
    setNumber('');
    setInitialBalance('');
    setShowAddForm(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const colorOptions = [
    { name: 'Roxo Principal', value: '#6F3DFF' },
    { name: 'Azul Premium', value: '#0F2C59' },
    { name: 'Verde Mint', value: '#10B981' },
    { name: 'Nubank Violet', value: '#820AD1' },
    { name: 'Dark Slate', value: '#1E293B' },
    { name: 'Laranja Inter', value: '#FF7A00' }
  ];

  return (
    <div className="space-y-6">
      
      {/* HEADER WITH ACTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Contas Bancárias</h2>
          <p className="text-xs text-slate-400">Gerencie suas contas correntes, poupanças e carteiras de investimento em um só lugar.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-100 transition-all self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Nova Conta Bancária
        </button>
      </div>

      {/* ADD ACCOUNT FORM */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-violet-100 rounded-2xl p-6 shadow-md shadow-violet-50/50 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Cadastrar Nova Conta</h3>
            <span className="text-xxs text-violet-600 font-bold bg-violet-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
              Balanço Automatizado Ativado
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Banco */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Instituição / Banco</label>
              <input
                type="text"
                required
                placeholder="Ex: Banco Itaú, Nubank, Bradesco..."
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Agência */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Agência</label>
              <input
                type="text"
                placeholder="Ex: 0102"
                value={agency}
                onChange={(e) => setAgency(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Número da Conta */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Número da Conta</label>
              <input
                type="text"
                required
                placeholder="Ex: 12345-6"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Tipo */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Tipo de Conta</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              >
                <option value="Corrente">Conta Corrente</option>
                <option value="Poupança">Conta Poupança</option>
                <option value="Investimento">Carteira de Investimentos</option>
                <option value="Outros">Outros / Dinheiro Físico</option>
              </select>
            </div>

            {/* Saldo Inicial */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Saldo Inicial (R$)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Cor do Cartão */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Cor de Destaque</label>
              <div className="flex items-center gap-2">
                <input 
                  type="color" 
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-10 h-10 border-0 rounded-xl cursor-pointer bg-transparent"
                />
                <select
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="flex-1 text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none"
                >
                  {colorOptions.map(co => (
                    <option key={co.value} value={co.value}>{co.name}</option>
                  ))}
                </select>
              </div>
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
              Salvar Conta Bancária
            </button>
          </div>
        </form>
      )}

      {/* ACCOUNTS SPREADSHEET CARD GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((acc) => {
          return (
            <div 
              key={acc.id} 
              className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between h-56"
            >
              
              {/* Premium Top Bar of Bank Card */}
              <div 
                className="h-2.5 w-full absolute top-0 left-0" 
                style={{ backgroundColor: acc.color }}
              />

              {/* Card Header Info */}
              <div className="p-6 pt-7 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider block">{acc.type}</span>
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
                      <Landmark className="w-4 h-4 text-slate-400" />
                      {acc.bank}
                    </h3>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xxs font-bold uppercase tracking-wider ${
                    acc.status === 'Ativo' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {acc.status}
                  </span>
                </div>

                <div className="space-y-1 font-mono text-xxs text-slate-400 font-semibold">
                  <p>Agência: {acc.agency || '0001'}</p>
                  <p>Conta: {acc.number}</p>
                </div>
              </div>

              {/* Card Footer Balance Info */}
              <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
                <div>
                  <span className="text-xxs text-slate-400 font-bold uppercase block tracking-wider">Saldo Consolidado</span>
                  <span className="text-lg font-bold text-slate-800 block tracking-tight">
                    {formatCurrency(acc.currentBalance)}
                  </span>
                </div>
                
                {/* Delete action button */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      const newInitial = prompt(`Atualizar o Saldo Inicial de ${acc.bank}? (Valor atual: ${acc.initialBalance})`, acc.initialBalance.toString());
                      if (newInitial !== null && !isNaN(parseFloat(newInitial))) {
                        onUpdateInitialBalance(acc.id, parseFloat(newInitial));
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-violet-600 hover:bg-white rounded-xl border border-transparent hover:border-slate-100 transition shadow-sm"
                    title="Editar Saldo Inicial"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Excluir a conta do ${acc.bank}? Isso não removerá os lançamentos associados a ela, mas ela não será mais exibida.`)) {
                        onDeleteAccount(acc.id);
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl border border-transparent hover:border-slate-100 transition shadow-sm"
                    title="Remover Conta"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>

              {/* Accent colored side overlay inside Card */}
              <div 
                className="absolute right-0 bottom-12 w-16 h-16 rounded-full opacity-5 pointer-events-none"
                style={{ backgroundColor: acc.color }}
              />

            </div>
          );
        })}
      </div>

      {/* SPREADSHEET DETAILED CALCULATION HELPER */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex gap-4 items-start">
        <AlertCircle className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-800">Cálculo de Conciliação Automática</h4>
          <p className="text-xxs text-slate-500 leading-relaxed">
            O <strong>Saldo Atual</strong> de cada conta é calculado em tempo real utilizando a fórmula: 
            <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-100 mx-1 text-slate-600 font-bold">
              Saldo Inicial + Receitas Conciliadas - Despesas Conciliadas (com exceção de Cartão de Crédito)
            </span>. 
            Modificações na tabela de transações atualizam os balanços bancários instantaneamente, eliminando riscos de descompasso contábil.
          </p>
        </div>
      </div>

    </div>
  );
}
