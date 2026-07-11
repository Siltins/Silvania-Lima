import React, { useMemo, useState } from 'react';
import { CreditCard, Transaction, BankAccount } from '../types';
import { Receipt, Check, AlertTriangle, AlertCircle, Calendar, CreditCard as CardIcon } from 'lucide-react';

interface InvoicesViewProps {
  cards: CreditCard[];
  transactions: Transaction[];
  accounts: BankAccount[];
  onPayInvoice: (cardBankName: string, month: string, year: number, accountId: string, totalValue: number) => void;
}

export default function InvoicesView({ 
  cards, 
  transactions, 
  accounts,
  onPayInvoice 
}: InvoicesViewProps) {
  
  const [payModal, setPayModal] = useState<{ cardBankName: string; month: string; year: number; value: number } | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState('');

  // Extract simulated current date from metadata: 2026-07-10
  const CURRENT_DATE = new Date('2026-07-10');

  // Helper formatting currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Auto-generate invoices from card transactions
  const invoicesList = useMemo(() => {
    const list: {
      id: string;
      cardName: string;
      cardBank: string;
      competence: string; // Mês/Ano
      monthName: string;
      yearNum: number;
      value: number;
      paid: boolean;
      dueDate: string;
      daysRemaining: number;
      status: 'Aberta' | 'Fechada' | 'Paga' | 'Vencida';
    }[] = [];

    // Group transactions by credit card, month, year
    const cardTransactions = transactions.filter(t => t.type === 'Despesa' && t.paymentMethod === 'Cartão de Crédito' && t.card);
    
    // Create unique key combinations
    const groups: Record<string, { cardBank: string; month: string; year: number; transactions: Transaction[] }> = {};
    
    cardTransactions.forEach(tx => {
      const cardBank = tx.card || '';
      const key = `${cardBank}-${tx.month}-${tx.year}`;
      if (!groups[key]) {
        groups[key] = {
          cardBank,
          month: tx.month,
          year: tx.year,
          transactions: []
        };
      }
      groups[key].transactions.push(tx);
    });

    // Translate months to numbers for date operations
    const monthMap: Record<string, number> = {
      'Janeiro': 0, 'Fevereiro': 1, 'Março': 2, 'Abril': 3, 'Maio': 4, 'Junho': 5,
      'Julho': 6, 'Agosto': 7, 'Setembro': 8, 'Outubro': 9, 'Novembro': 10, 'Dezembro': 11
    };

    Object.entries(groups).forEach(([key, group]) => {
      const card = cards.find(c => c.bank === group.cardBank);
      const cardName = card ? card.name : group.cardBank;
      const dueDay = card ? card.dueDay : 10;
      
      const totalVal = group.transactions.reduce((sum, t) => sum + t.value, 0);
      
      // Invoice is paid if all transactions in it are paid
      const allTransactionsPaid = group.transactions.every(t => t.paid);

      // Create due date
      const monthIndex = monthMap[group.month] ?? 6;
      const due = new Date(group.year, monthIndex, dueDay);
      
      // Calculate remaining days
      const diffTime = due.getTime() - CURRENT_DATE.getTime();
      const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Calculate Status
      let status: 'Aberta' | 'Fechada' | 'Paga' | 'Vencida' = 'Aberta';
      if (allTransactionsPaid) {
        status = 'Paga';
      } else if (daysRemaining < 0) {
        status = 'Vencida';
      } else if (daysRemaining <= 5) {
        status = 'Fechada'; // Closing soon
      }

      list.push({
        id: key,
        cardName,
        cardBank: group.cardBank,
        competence: `${group.month} / ${group.year}`,
        monthName: group.month,
        yearNum: group.year,
        value: totalVal,
        paid: allTransactionsPaid,
        dueDate: due.toLocaleDateString('pt-BR'),
        daysRemaining,
        status
      });
    });

    // Sort by due date (newest first)
    return list.sort((a, b) => b.id.localeCompare(a.id));
  }, [cards, transactions]);

  // Handle pay click
  const handlePayClick = (inv: typeof invoicesList[0]) => {
    if (accounts.length === 0) {
      alert('Por favor, cadastre uma conta bancária ativa para liquidar faturas.');
      return;
    }
    setSelectedAccountId(accounts[0].id);
    setPayModal({
      cardBankName: inv.cardBank,
      month: inv.monthName,
      year: inv.yearNum,
      value: inv.value
    });
  };

  // Submit payment
  const handleConfirmPayment = () => {
    if (!payModal) return;
    
    onPayInvoice(
      payModal.cardBankName,
      payModal.month,
      payModal.year,
      selectedAccountId,
      payModal.value
    );

    setPayModal(null);
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800">Faturas de Cartões de Crédito</h2>
        <p className="text-xs text-slate-400">Acompanhe faturas mensais, prazos de vencimento e efetue a liquidação integrada com suas contas.</p>
      </div>

      {/* INVOICES LIST TABLE */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden" id="invoices-spreadsheet-card">
        
        {/* Mobile-Friendly list of invoices (hidden on large screens) */}
        <div className="block lg:hidden divide-y divide-slate-100" id="invoices-mobile-list">
          {invoicesList.length === 0 ? (
            <div className="text-center py-10 text-slate-300 font-semibold text-xs">
              Nenhuma fatura lançada ainda. Adicione transações com Cartão de Crédito para gerá-las.
            </div>
          ) : (
            invoicesList.map((inv) => {
              return (
                <div key={inv.id} className="p-4 space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                      <CardIcon className="w-4 h-4 text-violet-600" />
                      {inv.cardName}
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xxs font-bold uppercase tracking-wider ${
                      inv.status === 'Paga' ? 'bg-emerald-50 text-emerald-700' :
                      inv.status === 'Vencida' ? 'bg-rose-50 text-rose-700' :
                      inv.status === 'Fechada' ? 'bg-amber-50 text-amber-700' :
                      'bg-sky-50 text-sky-700'
                    }`}>
                      {inv.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-end gap-4">
                    <div className="space-y-0.5">
                      <p className="text-xxs text-slate-500">Instituição: <strong className="text-slate-700 font-semibold">{inv.cardBank}</strong></p>
                      <p className="text-xxs text-slate-500">Competência: <strong className="text-slate-700 font-semibold">{inv.competence}</strong></p>
                      <p className="text-xxs text-slate-500 font-mono">Vence em: {inv.dueDate}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="text-sm font-bold block text-slate-800">
                        {formatCurrency(inv.value)}
                      </span>
                      {inv.paid ? (
                        <span className="text-xxs text-slate-400 italic block">Liquidada</span>
                      ) : inv.daysRemaining < 0 ? (
                        <span className="text-rose-600 font-bold text-xxs block">Vencida há {Math.abs(inv.daysRemaining)} dias</span>
                      ) : (
                        <span className="text-slate-600 font-semibold text-xxs block">{inv.daysRemaining} dias restantes</span>
                      )}
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="flex justify-end pt-2 border-t border-slate-100">
                    {inv.paid ? (
                      <span className="text-xxs text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg">
                        Paga 🎉
                      </span>
                    ) : (
                      <button
                        onClick={() => handlePayClick(inv)}
                        className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xxs font-bold shadow transition-all"
                      >
                        Liquidar Fatura
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop-Friendly Table (hidden on mobile) */}
        <div className="hidden lg:block overflow-x-auto" id="invoices-desktop-table">
          <table className="w-full border-collapse text-left text-xs font-medium text-slate-600">
            <thead className="bg-slate-50 text-slate-400 uppercase font-bold tracking-wider text-xxs border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Cartão</th>
                <th className="px-6 py-4">Instituição</th>
                <th className="px-6 py-4">Competência</th>
                <th className="px-6 py-4 text-right">Valor da Fatura</th>
                <th className="px-6 py-4">Vencimento</th>
                <th className="px-6 py-4">Dias Restantes</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoicesList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-300 font-medium">
                    Nenhuma fatura lançada ainda. Adicione transações com Cartão de Crédito para gerá-las.
                  </td>
                </tr>
              ) : (
                invoicesList.map((inv) => {
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-bold text-slate-800 flex items-center gap-2">
                          <CardIcon className="w-4 h-4 text-violet-600" />
                          {inv.cardName}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{inv.cardBank}</td>
                      <td className="px-6 py-4">
                        <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-lg text-xxs font-bold">
                          {inv.competence}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-xs text-slate-800">
                        {formatCurrency(inv.value)}
                      </td>
                      <td className="px-6 py-4 font-mono font-semibold text-slate-500">{inv.dueDate}</td>
                      <td className="px-6 py-4">
                        {inv.paid ? (
                          <span className="text-xxs text-slate-400 italic">Liquidada</span>
                        ) : inv.daysRemaining < 0 ? (
                          <span className="text-rose-600 font-bold text-xxs">Vencida há {Math.abs(inv.daysRemaining)} dias</span>
                        ) : (
                          <span className="text-slate-600 font-semibold text-xxs">{inv.daysRemaining} dias restantes</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xxs font-bold uppercase tracking-wider ${
                          inv.status === 'Paga' ? 'bg-emerald-50 text-emerald-700' :
                          inv.status === 'Vencida' ? 'bg-rose-50 text-rose-700' :
                          inv.status === 'Fechada' ? 'bg-amber-50 text-amber-700' :
                          'bg-sky-50 text-sky-700'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {inv.paid ? (
                          <span className="text-xxs text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-lg">
                            Paga 🎉
                          </span>
                        ) : (
                          <button
                            onClick={() => handlePayClick(inv)}
                            className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xxs font-bold shadow transition-all"
                          >
                            Liquidar Fatura
                          </button>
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

      {/* PAY INVOICE MODAL INTEGRATION */}
      {payModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-100 shadow-xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-violet-50 text-violet-600 rounded-xl">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">Liquidar Fatura Mensal</h3>
                <p className="text-xxs text-slate-400">Selecione uma conta bancária ativa para debitar o valor.</p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl space-y-1.5 border border-slate-100">
              <div className="flex justify-between text-xxs text-slate-400">
                <span>Cartão:</span>
                <span className="font-bold text-slate-700">{payModal.cardBankName}</span>
              </div>
              <div className="flex justify-between text-xxs text-slate-400">
                <span>Competência:</span>
                <span className="font-bold text-slate-700">{payModal.month} / {payModal.year}</span>
              </div>
              <div className="flex justify-between text-xs font-bold pt-1.5 border-t border-slate-200 text-slate-800">
                <span>Total a Pagar:</span>
                <span className="text-violet-600">{formatCurrency(payModal.value)}</span>
              </div>
            </div>

            {/* Select Bank Account */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Conta para Débito</label>
              <select
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.bank} (Saldo: {formatCurrency(acc.currentBalance)})</option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-100 transition"
              >
                Confirmar Pagamento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SPREADSHEET DETAILED CALCULATION HELPER */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex gap-4 items-start">
        <AlertCircle className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-800">Como funciona o fechamento das faturas?</h4>
          <p className="text-xxs text-slate-500 leading-relaxed">
            As faturas de cartão de crédito são geradas <strong>automaticamente</strong> agrupando todas as compras de acordo com o cartão utilizado, mês e ano. Ao clicar em <strong>Liquidar Fatura</strong>, o sistema debita automaticamente o valor total consolidado da conta selecionada, mantendo o controle patrimonial integrado e restaurando o limite de crédito disponível do cartão correspondente.
          </p>
        </div>
      </div>

    </div>
  );
}
