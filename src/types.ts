export interface BankAccount {
  id: string;
  bank: string;
  agency: string;
  number: string;
  type: 'Corrente' | 'Poupança' | 'Investimento' | 'Outros';
  initialBalance: number;
  currentBalance: number;
  color: string;
  status: 'Ativo' | 'Inativo';
}

export interface CreditCard {
  id: string;
  bank: string;
  name: string;
  limit: number;
  availableLimit: number;
  bestDay: number;
  dueDay: number;
  brand: string;
  color: string;
  status: 'Ativo' | 'Inativo';
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  type: 'Receita' | 'Despesa';
  category: string;
  subcategory: string;
  account: string;
  card?: string; // Optional - only if credit card was used
  value: number;
  paid: boolean;
  paymentMethod: string;
  observation: string;
  month: string; // e.g. "Janeiro", "Fevereiro"
  year: number;
}

export interface Invoice {
  id: string;
  cardId: string;
  cardName: string;
  month: string;
  year: number;
  value: number;
  paid: boolean;
  dueDate: string;
  daysRemaining: number;
  status: 'Aberta' | 'Fechada' | 'Paga' | 'Vencida';
}

export interface Investment {
  id: string;
  type: string;
  institution: string;
  appliedValue: number;
  currentValue: number;
  yieldPercent: number;
  date: string;
  observation: string;
}

export interface Goal {
  id: string;
  objective: string;
  targetValue: number;
  currentValue: number;
  deadline: string;
  progress: number; // 0 to 100
  status: 'Em progresso' | 'Atingida' | 'Crítica';
}

export interface AppConfig {
  year: number;
  currentMonth: string;
  primaryColor: string;
  username: string;
  currency: string;
  firstDayOfWeek: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'Receita' | 'Despesa';
  subcategories: string[];
}
