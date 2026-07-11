import { BankAccount, CreditCard, Transaction, Investment, Goal, Category, AppConfig } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-r1',
    name: 'Salário',
    type: 'Receita',
    subcategories: ['Mensal', 'Adicional', 'Bônus']
  },
  {
    id: 'cat-r2',
    name: 'Freelancer',
    type: 'Receita',
    subcategories: ['Design', 'Desenvolvimento', 'Consultoria']
  },
  {
    id: 'cat-r3',
    name: 'Dividendos',
    type: 'Receita',
    subcategories: ['Ações', 'Fundos Imobiliários', 'Renda Fixa']
  },
  {
    id: 'cat-r4',
    name: 'Aluguéis',
    type: 'Receita',
    subcategories: ['Imóvel Residencial', 'Imóvel Comercial']
  },
  {
    id: 'cat-r5',
    name: 'Outros',
    type: 'Receita',
    subcategories: ['Reembolsos', 'Vendas', 'Premios']
  },
  // Despesas
  {
    id: 'cat-d1',
    name: 'Moradia',
    type: 'Despesa',
    subcategories: ['Aluguel', 'Condomínio', 'Manutenção', 'Reforma']
  },
  {
    id: 'cat-d2',
    name: 'Alimentação',
    type: 'Despesa',
    subcategories: ['Restaurantes', 'Delivery', 'Lanches', 'Cafés']
  },
  {
    id: 'cat-d3',
    name: 'Mercado',
    type: 'Despesa',
    subcategories: ['Feira', 'Supermercado', 'Padaria', 'Higiene']
  },
  {
    id: 'cat-d4',
    name: 'Combustível',
    type: 'Despesa',
    subcategories: ['Gasolina', 'Álcool', 'Diesel', 'Gás']
  },
  {
    id: 'cat-d5',
    name: 'Lazer',
    type: 'Despesa',
    subcategories: ['Cinema', 'Shows', 'Festas', 'Hobbies']
  },
  {
    id: 'cat-d6',
    name: 'Viagem',
    type: 'Despesa',
    subcategories: ['Passagens', 'Hospedagem', 'Passeios', 'Alimentação']
  },
  {
    id: 'cat-d7',
    name: 'Saúde',
    type: 'Despesa',
    subcategories: ['Plano de Saúde', 'Medicamentos', 'Consultas', 'Exames']
  },
  {
    id: 'cat-d8',
    name: 'Educação',
    type: 'Despesa',
    subcategories: ['Mensalidade', 'Cursos', 'Livros', 'Material Escolar']
  },
  {
    id: 'cat-d9',
    name: 'Pets',
    type: 'Despesa',
    subcategories: ['Ração', 'Veterinário', 'Banho e Tosa', 'Brinquedos']
  },
  {
    id: 'cat-d10',
    name: 'Impostos',
    type: 'Despesa',
    subcategories: ['IPVA', 'IPTU', 'IRPF', 'Taxas']
  },
  {
    id: 'cat-d11',
    name: 'Assinaturas',
    type: 'Despesa',
    subcategories: ['Streaming', 'SaaS', 'Softwares', 'Clube de Benefícios']
  },
  {
    id: 'cat-d12',
    name: 'Internet',
    type: 'Despesa',
    subcategories: ['Banda Larga', 'Wi-Fi Móvel']
  },
  {
    id: 'cat-d13',
    name: 'Telefone',
    type: 'Despesa',
    subcategories: ['Plano Celular', 'Fixo']
  },
  {
    id: 'cat-d14',
    name: 'Energia',
    type: 'Despesa',
    subcategories: ['Conta de Luz']
  },
  {
    id: 'cat-d15',
    name: 'Água',
    type: 'Despesa',
    subcategories: ['Conta de Água', 'Saneamento']
  },
  {
    id: 'cat-d16',
    name: 'Transporte',
    type: 'Despesa',
    subcategories: ['Metrô', 'Ônibus', 'Uber/99', 'Pedágio']
  },
  {
    id: 'cat-d17',
    name: 'Investimentos',
    type: 'Despesa',
    subcategories: ['Aporte Renda Fixa', 'Aporte Ações', 'Previdência']
  },
  {
    id: 'cat-d18',
    name: 'Outros',
    type: 'Despesa',
    subcategories: ['Presentes', 'Tarifas Bancárias', 'Imprevistos']
  }
];

export const DEFAULT_ACCOUNTS: BankAccount[] = [
  {
    id: 'acc-1',
    bank: 'Banco Itaú',
    agency: '0340',
    number: '43920-1',
    type: 'Corrente',
    initialBalance: 5000.00,
    currentBalance: 7854.20,
    color: '#6F3DFF', // Roxo principal
    status: 'Ativo'
  },
  {
    id: 'acc-2',
    bank: 'Nubank',
    agency: '0001',
    number: '192049-2',
    type: 'Corrente',
    initialBalance: 1200.00,
    currentBalance: 2430.50,
    color: '#820AD1', // Roxo Nubank
    status: 'Ativo'
  },
  {
    id: 'acc-3',
    bank: 'XP Investimentos',
    agency: '0001',
    number: '548239-0',
    type: 'Investimento',
    initialBalance: 15000.00,
    currentBalance: 24500.00,
    color: '#FFC700', // Dourado XP
    status: 'Ativo'
  }
];

export const DEFAULT_CARDS: CreditCard[] = [
  {
    id: 'card-1',
    bank: 'Nubank Ultra',
    name: 'Roxinho Metal',
    limit: 10000.00,
    availableLimit: 7850.00,
    bestDay: 28,
    dueDay: 5,
    brand: 'Mastercard',
    color: '#6F3DFF',
    status: 'Ativo'
  },
  {
    id: 'card-2',
    bank: 'Itaú Personalité',
    name: 'Visa Infinite',
    limit: 25000.00,
    availableLimit: 23200.00,
    bestDay: 12,
    dueDay: 20,
    brand: 'Visa',
    color: '#0F2C59',
    status: 'Ativo'
  }
];

export const DEFAULT_INVESTMENTS: Investment[] = [
  {
    id: 'inv-1',
    type: 'Renda Fixa CDB',
    institution: 'XP Investimentos',
    appliedValue: 10000.00,
    currentValue: 11250.00,
    yieldPercent: 12.5,
    date: '2026-01-15',
    observation: 'CDB liquidez diária 110% CDI'
  },
  {
    id: 'inv-2',
    type: 'Tesouro Selic 2029',
    institution: 'Banco Itaú',
    appliedValue: 8000.00,
    currentValue: 8450.00,
    yieldPercent: 5.62,
    date: '2026-02-20',
    observation: 'Reserva de emergência adicional'
  },
  {
    id: 'inv-3',
    type: 'Fundos Imobiliários',
    institution: 'XP Investimentos',
    appliedValue: 5000.00,
    currentValue: 4800.00,
    yieldPercent: -4.0,
    date: '2026-03-05',
    observation: 'FIIs de Tijolo e Papel diversificados'
  }
];

export const DEFAULT_GOALS: Goal[] = [
  {
    id: 'goal-1',
    objective: 'Reserva de Emergência',
    targetValue: 20000.00,
    currentValue: 15000.00,
    deadline: '2026-12-31',
    progress: 75,
    status: 'Em progresso'
  },
  {
    id: 'goal-2',
    objective: 'Viagem para o Chile',
    targetValue: 8000.00,
    currentValue: 8000.00,
    deadline: '2026-08-15',
    progress: 100,
    status: 'Atingida'
  },
  {
    id: 'goal-3',
    objective: 'Troca de Carro',
    targetValue: 60000.00,
    currentValue: 15000.00,
    deadline: '2027-06-30',
    progress: 25,
    status: 'Em progresso'
  },
  {
    id: 'goal-4',
    objective: 'Curso de Especialização',
    targetValue: 5000.00,
    currentValue: 400.00,
    deadline: '2026-09-01',
    progress: 8,
    status: 'Crítica'
  }
];

export const DEFAULT_CONFIG: AppConfig = {
  year: 2026,
  currentMonth: 'Julho',
  primaryColor: '#6F3DFF',
  username: 'Sérgio Lima',
  currency: 'BRL',
  firstDayOfWeek: 'Segunda-feira'
};

export const DEFAULT_TRANSACTIONS: Transaction[] = [
  // Janeiro 2026
  {
    id: 't-1',
    date: '2026-01-05',
    description: 'Salário Mensal',
    type: 'Receita',
    category: 'Salário',
    subcategory: 'Mensal',
    account: 'Banco Itaú',
    value: 8500.00,
    paid: true,
    paymentMethod: 'Transferência',
    observation: 'Salário integral CLT',
    month: 'Janeiro',
    year: 2026
  },
  {
    id: 't-2',
    date: '2026-01-10',
    description: 'Aluguel do Apartamento',
    type: 'Despesa',
    category: 'Moradia',
    subcategory: 'Aluguel',
    account: 'Banco Itaú',
    value: 2200.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Aluguel mensal ap 402',
    month: 'Janeiro',
    year: 2026
  },
  {
    id: 't-3',
    date: '2026-01-15',
    description: 'Aporte CDB',
    type: 'Despesa',
    category: 'Investimentos',
    subcategory: 'Aporte Renda Fixa',
    account: 'XP Investimentos',
    value: 1500.00,
    paid: true,
    paymentMethod: 'Transferência',
    observation: 'Investimento mensal',
    month: 'Janeiro',
    year: 2026
  },
  {
    id: 't-4',
    date: '2026-01-18',
    description: 'Supermercado Mensal',
    type: 'Despesa',
    category: 'Mercado',
    subcategory: 'Supermercado',
    account: 'Nubank',
    card: 'Nubank Ultra',
    value: 850.00,
    paid: true,
    paymentMethod: 'Cartão de Crédito',
    observation: 'Compras do mês',
    month: 'Janeiro',
    year: 2026
  },
  // Fevereiro 2026
  {
    id: 't-5',
    date: '2026-02-05',
    description: 'Salário Mensal',
    type: 'Receita',
    category: 'Salário',
    subcategory: 'Mensal',
    account: 'Banco Itaú',
    value: 8500.00,
    paid: true,
    paymentMethod: 'Transferência',
    observation: 'Salário CLT',
    month: 'Fevereiro',
    year: 2026
  },
  {
    id: 't-6',
    date: '2026-02-12',
    description: 'Aluguel do Apartamento',
    type: 'Despesa',
    category: 'Moradia',
    subcategory: 'Aluguel',
    account: 'Banco Itaú',
    value: 2200.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Aluguel mensal',
    month: 'Fevereiro',
    year: 2026
  },
  {
    id: 't-7',
    date: '2026-02-14',
    description: 'Projeto Freelance Logo',
    type: 'Receita',
    category: 'Freelancer',
    subcategory: 'Design',
    account: 'Nubank',
    value: 1200.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Logo para startup parceira',
    month: 'Fevereiro',
    year: 2026
  },
  {
    id: 't-8',
    date: '2026-02-20',
    description: 'Jantar Restaurante Japonês',
    type: 'Despesa',
    category: 'Alimentação',
    subcategory: 'Restaurantes',
    account: 'Itaú Personalité',
    card: 'Itaú Personalité',
    value: 320.00,
    paid: true,
    paymentMethod: 'Cartão de Crédito',
    observation: 'Aniversário de namoro',
    month: 'Fevereiro',
    year: 2026
  },
  // Março 2026
  {
    id: 't-9',
    date: '2026-03-05',
    description: 'Salário Mensal',
    type: 'Receita',
    category: 'Salário',
    subcategory: 'Mensal',
    account: 'Banco Itaú',
    value: 8500.00,
    paid: true,
    paymentMethod: 'Transferência',
    observation: 'Salário CLT',
    month: 'Março',
    year: 2026
  },
  {
    id: 't-10',
    date: '2026-03-10',
    description: 'Aluguel do Apartamento',
    type: 'Despesa',
    category: 'Moradia',
    subcategory: 'Aluguel',
    account: 'Banco Itaú',
    value: 2200.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Aluguel',
    month: 'Março',
    year: 2026
  },
  {
    id: 't-11',
    date: '2026-03-15',
    description: 'Consumo de Energia',
    type: 'Despesa',
    category: 'Energia',
    subcategory: 'Conta de Luz',
    account: 'Banco Itaú',
    value: 185.40,
    paid: true,
    paymentMethod: 'Débito Automático',
    observation: 'Enel residencial',
    month: 'Março',
    year: 2026
  },
  {
    id: 't-12',
    date: '2026-03-25',
    description: 'Ração e Veterinário',
    type: 'Despesa',
    category: 'Pets',
    subcategory: 'Veterinário',
    account: 'Nubank',
    card: 'Nubank Ultra',
    value: 450.00,
    paid: true,
    paymentMethod: 'Cartão de Crédito',
    observation: 'Consulta de rotina do Rex',
    month: 'Março',
    year: 2026
  },
  // Abril 2026
  {
    id: 't-13',
    date: '2026-04-05',
    description: 'Salário Mensal',
    type: 'Receita',
    category: 'Salário',
    subcategory: 'Mensal',
    account: 'Banco Itaú',
    value: 8500.00,
    paid: true,
    paymentMethod: 'Transferência',
    observation: 'Salário CLT',
    month: 'Abril',
    year: 2026
  },
  {
    id: 't-14',
    date: '2026-04-10',
    description: 'Aluguel do Apartamento',
    type: 'Despesa',
    category: 'Moradia',
    subcategory: 'Aluguel',
    account: 'Banco Itaú',
    value: 2200.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Aluguel',
    month: 'Abril',
    year: 2026
  },
  {
    id: 't-15',
    date: '2026-04-15',
    description: 'Reembolso Viagem Trabalho',
    type: 'Receita',
    category: 'Outros',
    subcategory: 'Reembolsos',
    account: 'Banco Itaú',
    value: 750.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Alimentação e táxi SP',
    month: 'Abril',
    year: 2026
  },
  {
    id: 't-16',
    date: '2026-04-20',
    description: 'Combustível Posto Ipiranga',
    type: 'Despesa',
    category: 'Combustível',
    subcategory: 'Gasolina',
    account: 'Nubank',
    card: 'Nubank Ultra',
    value: 230.00,
    paid: true,
    paymentMethod: 'Cartão de Crédito',
    observation: 'Tanque cheio',
    month: 'Abril',
    year: 2026
  },
  // Maio 2026
  {
    id: 't-17',
    date: '2026-05-05',
    description: 'Salário Mensal',
    type: 'Receita',
    category: 'Salário',
    subcategory: 'Mensal',
    account: 'Banco Itaú',
    value: 8500.00,
    paid: true,
    paymentMethod: 'Transferência',
    observation: 'Salário CLT',
    month: 'Maio',
    year: 2026
  },
  {
    id: 't-18',
    date: '2026-05-10',
    description: 'Aluguel do Apartamento',
    type: 'Despesa',
    category: 'Moradia',
    subcategory: 'Aluguel',
    account: 'Banco Itaú',
    value: 2200.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Aluguel',
    month: 'Maio',
    year: 2026
  },
  {
    id: 't-19',
    date: '2026-05-12',
    description: 'Compra de Livros Técnicos',
    type: 'Despesa',
    category: 'Educação',
    subcategory: 'Livros',
    account: 'Nubank',
    card: 'Nubank Ultra',
    value: 180.00,
    paid: true,
    paymentMethod: 'Cartão de Crédito',
    observation: 'Livros de React e Python',
    month: 'Maio',
    year: 2026
  },
  {
    id: 't-20',
    date: '2026-05-25',
    description: 'Rendimento de Dividendos',
    type: 'Receita',
    category: 'Dividendos',
    subcategory: 'Fundos Imobiliários',
    account: 'XP Investimentos',
    value: 350.00,
    paid: true,
    paymentMethod: 'Transferência',
    observation: 'Proventos mensais MXRF11 / HGLG11',
    month: 'Maio',
    year: 2026
  },
  // Junho 2026
  {
    id: 't-21',
    date: '2026-06-05',
    description: 'Salário Mensal',
    type: 'Receita',
    category: 'Salário',
    subcategory: 'Mensal',
    account: 'Banco Itaú',
    value: 8500.00,
    paid: true,
    paymentMethod: 'Transferência',
    observation: 'Salário CLT',
    month: 'Junho',
    year: 2026
  },
  {
    id: 't-22',
    date: '2026-06-10',
    description: 'Aluguel do Apartamento',
    type: 'Despesa',
    category: 'Moradia',
    subcategory: 'Aluguel',
    account: 'Banco Itaú',
    value: 2200.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Aluguel',
    month: 'Junho',
    year: 2026
  },
  {
    id: 't-23',
    date: '2026-06-18',
    description: 'Supermercado Carrefour',
    type: 'Despesa',
    category: 'Mercado',
    subcategory: 'Supermercado',
    account: 'Nubank',
    card: 'Nubank Ultra',
    value: 920.00,
    paid: true,
    paymentMethod: 'Cartão de Crédito',
    observation: 'Compras do mês jun',
    month: 'Junho',
    year: 2026
  },
  {
    id: 't-24',
    date: '2026-06-22',
    description: 'Assinatura Netflix & Spotify',
    type: 'Despesa',
    category: 'Assinaturas',
    subcategory: 'Streaming',
    account: 'Nubank',
    card: 'Nubank Ultra',
    value: 85.90,
    paid: true,
    paymentMethod: 'Cartão de Crédito',
    observation: 'Streaming recorrente',
    month: 'Junho',
    year: 2026
  },
  {
    id: 't-25',
    date: '2026-06-28',
    description: 'Freelance Website WordPress',
    type: 'Receita',
    category: 'Freelancer',
    subcategory: 'Desenvolvimento',
    account: 'Nubank',
    value: 2500.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Entrega final site institucional',
    month: 'Junho',
    year: 2026
  },
  // Julho 2026 (Mês Atual em Configurações)
  {
    id: 't-26',
    date: '2026-07-05',
    description: 'Salário Mensal',
    type: 'Receita',
    category: 'Salário',
    subcategory: 'Mensal',
    account: 'Banco Itaú',
    value: 8500.00,
    paid: true,
    paymentMethod: 'Transferência',
    observation: 'Salário CLT regular',
    month: 'Julho',
    year: 2026
  },
  {
    id: 't-27',
    date: '2026-07-10',
    description: 'Aluguel do Apartamento',
    type: 'Despesa',
    category: 'Moradia',
    subcategory: 'Aluguel',
    account: 'Banco Itaú',
    value: 2200.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Aluguel julho',
    month: 'Julho',
    year: 2026
  },
  {
    id: 't-28',
    date: '2026-07-08',
    description: 'Supermercado Pão de Açúcar',
    type: 'Despesa',
    category: 'Mercado',
    subcategory: 'Supermercado',
    account: 'Nubank',
    card: 'Nubank Ultra',
    value: 740.00,
    paid: true,
    paymentMethod: 'Cartão de Crédito',
    observation: 'Feira quinzenal',
    month: 'Julho',
    year: 2026
  },
  {
    id: 't-29',
    date: '2026-07-09',
    description: 'Combustível Ipiranga',
    type: 'Despesa',
    category: 'Combustível',
    subcategory: 'Gasolina',
    account: 'Nubank',
    card: 'Nubank Ultra',
    value: 150.00,
    paid: true,
    paymentMethod: 'Cartão de Crédito',
    observation: 'Meio tanque',
    month: 'Julho',
    year: 2026
  },
  {
    id: 't-30',
    date: '2026-07-06',
    description: 'Consulta Odontológica',
    type: 'Despesa',
    category: 'Saúde',
    subcategory: 'Consultas',
    account: 'Banco Itaú',
    value: 350.00,
    paid: true,
    paymentMethod: 'Pix',
    observation: 'Limpeza e revisão semestral',
    month: 'Julho',
    year: 2026
  },
  {
    id: 't-31',
    date: '2026-07-04',
    description: 'Rendimento Dividendos FIIs',
    type: 'Receita',
    category: 'Dividendos',
    subcategory: 'Fundos Imobiliários',
    account: 'XP Investimentos',
    value: 410.00,
    paid: true,
    paymentMethod: 'Transferência',
    observation: 'Dividendos Julho',
    month: 'Julho',
    year: 2026
  },
  {
    id: 't-32',
    date: '2026-07-07',
    description: 'Jantar Pizzaria Gourmet',
    type: 'Despesa',
    category: 'Alimentação',
    subcategory: 'Restaurantes',
    account: 'Nubank',
    card: 'Nubank Ultra',
    value: 180.00,
    paid: true,
    paymentMethod: 'Cartão de Crédito',
    observation: 'Reunião de amigos',
    month: 'Julho',
    year: 2026
  },
  {
    id: 't-33',
    date: '2026-07-15',
    description: 'Internet Fibra Óptica',
    type: 'Despesa',
    category: 'Internet',
    subcategory: 'Banda Larga',
    account: 'Banco Itaú',
    value: 120.00,
    paid: false, // Not paid yet, near due
    paymentMethod: 'Boleto',
    observation: 'Claro Fibra residencial',
    month: 'Julho',
    year: 2026
  },
  {
    id: 't-34',
    date: '2026-07-20',
    description: 'Seguro de Carro Anual',
    type: 'Despesa',
    category: 'Impostos',
    subcategory: 'Taxas',
    account: 'Itaú Personalité',
    card: 'Itaú Personalité',
    value: 1800.00,
    paid: false, // Pending
    paymentMethod: 'Cartão de Crédito',
    observation: 'Parcela 1 de 5 Porto Seguro',
    month: 'Julho',
    year: 2026
  }
];
