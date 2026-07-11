import React from 'react';
import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  Wallet, 
  CreditCard, 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  LineChart, 
  Target, 
  FolderHeart, 
  Settings,
  Coins,
  X,
  ShieldCheck
} from 'lucide-react';
import { AppConfig } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  config: AppConfig;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  isAdmin?: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, config, isOpenMobile, onCloseMobile, isAdmin }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transações', icon: ArrowRightLeft },
    { id: 'accounts', label: 'Contas Bancárias', icon: Wallet },
    { id: 'cards', label: 'Cartão de Crédito', icon: CreditCard },
    { id: 'invoices', label: 'Faturas', icon: FileText },
    { id: 'receitas', label: 'Cadastrar Receita', icon: TrendingUp, color: 'text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700' },
    { id: 'despesas', label: 'Cadastrar Despesa', icon: TrendingDown, color: 'text-rose-600 hover:bg-rose-50 hover:text-rose-700' },
    { id: 'investments', label: 'Investimentos', icon: LineChart },
    { id: 'goals', label: 'Metas Financeiras', icon: Target },
    { id: 'categories', label: 'Categorias', icon: FolderHeart },
    { id: 'settings', label: 'Configurações', icon: Settings },
    ...(isAdmin ? [{ id: 'admin', label: 'Painel Admin', icon: ShieldCheck, color: 'text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 border-t border-indigo-100/50 pt-2.5 mt-2 font-bold' }] : []),
  ];

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full w-full">
      {/* Brand Logo */}
      <div className="p-6 border-b border-slate-50 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-white shadow-sm shadow-violet-200">
          <Coins className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800 tracking-tight leading-none">ApexFin</h1>
          <span className="text-xxs font-bold text-violet-600 uppercase tracking-widest mt-1 block">Gestão Inteligente</span>
        </div>
      </div>

      {/* User Profile Summary */}
      <div className="p-5 border-b border-slate-50 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-violet-100 border border-violet-200 flex items-center justify-center font-semibold text-violet-700 text-sm">
            {config.username ? config.username.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U'}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-700">{config.username}</h3>
            <p className="text-xs text-slate-400 font-medium">{config.currentMonth} / {config.year}</p>
          </div>
        </div>
      </div>

      {/* Menu Options */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1.5 custom-scrollbar">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          let buttonClass = "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ";
          
          if (item.color) {
            // Special color for quick actions
            buttonClass += isActive 
              ? " bg-violet-50 text-violet-700 shadow-sm border border-violet-100" 
              : ` ${item.color}`;
          } else {
            buttonClass += isActive
              ? " bg-violet-600 text-white shadow-md shadow-violet-100"
              : " text-slate-500 hover:bg-slate-50 hover:text-slate-800";
          }

          return (
            <button
              key={item.id}
              id={`${isMobile ? 'mobile-' : ''}sidebar-tab-${item.id}`}
              onClick={() => {
                setActiveTab(item.id);
                if (isMobile && onCloseMobile) {
                  onCloseMobile();
                }
              }}
              className={buttonClass}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-current" />
              )}
            </button>
          );
        })}
      </nav>

      {/* ApexFin Footer */}
      <div className="p-4 border-t border-slate-50 bg-slate-50/30 text-center">
        <p className="text-xxs text-slate-400 font-medium">ApexFin • Inteligência e Performance</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside id="main-sidebar" className="hidden lg:flex w-64 bg-white border-r border-slate-100 flex-col h-screen sticky top-0 shrink-0">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div 
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300"
          />
          {/* Content */}
          <aside className="relative flex w-64 max-w-xs flex-1 flex-col bg-white border-r border-slate-100 h-full shadow-2xl z-50">
            {/* Close Button */}
            <div className="absolute top-4 right-4">
              <button 
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
                id="close-mobile-sidebar-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
