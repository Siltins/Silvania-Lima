import React, { useState } from 'react';
import { Category } from '../types';
import { Plus, FolderPlus, Tag, Trash2, ArrowUpRight, ArrowDownRight, FolderHeart } from 'lucide-react';

interface CategoriesViewProps {
  categories: Category[];
  onAddCategory: (category: Omit<Category, 'id'>) => void;
  onDeleteCategory: (id: string) => void;
  onAddSubcategory: (categoryId: string, subcategoryName: string) => void;
}

export default function CategoriesView({
  categories,
  onAddCategory,
  onDeleteCategory,
  onAddSubcategory
}: CategoriesViewProps) {
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<'Receita' | 'Despesa'>('Despesa');
  const [subInput, setSubInput] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Por favor, informe o nome da categoria.');
      return;
    }

    onAddCategory({
      name,
      type,
      subcategories: ['Geral']
    });

    setName('');
    setShowAddForm(false);
  };

  const handleAddSub = (catId: string) => {
    const text = subInput[catId];
    if (!text || !text.trim()) return;

    onAddSubcategory(catId, text.trim());
    setSubInput({
      ...subInput,
      [catId]: ''
    });
  };

  const receitaCategories = categories.filter(c => c.type === 'Receita');
  const despesaCategories = categories.filter(c => c.type === 'Despesa');

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Cadastro de Categorias</h2>
          <p className="text-xs text-slate-400">Personalize as categorias e subcategorias utilizadas nos lançamentos automáticos.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-100 transition-all self-start sm:self-center"
        >
          <FolderPlus className="w-4 h-4" />
          Nova Categoria Principal
        </button>
      </div>

      {/* ADD CATEGORY FORM */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-violet-100 rounded-2xl p-6 shadow-md shadow-violet-50/50 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Cadastrar Nova Categoria</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Nome */}
            <div className="space-y-1 md:col-span-2">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Nome da Categoria</label>
              <input
                type="text"
                required
                placeholder="Ex: Seguros, Doações, Lanches Especiais..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400 focus:bg-white"
              />
            </div>

            {/* Tipo */}
            <div className="space-y-1">
              <label className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Tipo</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:border-violet-400"
              >
                <option value="Despesa">Despesa (Saída)</option>
                <option value="Receita">Receita (Entrada)</option>
              </select>
            </div>

          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-100 transition"
            >
              Salvar Categoria
            </button>
          </div>
        </form>
      )}

      {/* CATEGORIES BREAKDOWN BY TYPE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Receitas */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-50">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <ArrowUpRight className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Categorias de Receitas</h3>
              <p className="text-xxs text-slate-400">Entradas e fontes de captação financeira</p>
            </div>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {receitaCategories.map(cat => (
              <div key={cat.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                    <FolderHeart className="w-3.5 h-3.5 text-emerald-600" />
                    {cat.name}
                  </span>
                  
                  {/* Delete category */}
                  <button
                    onClick={() => {
                      if (confirm(`Excluir categoria ${cat.name}? Lançamentos existentes que utilizam ela manterão o nome.`)) {
                        onDeleteCategory(cat.id);
                      }
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subcategories list */}
                <div className="flex flex-wrap gap-1.5">
                  {cat.subcategories.map(sub => (
                    <span key={sub} className="text-xxs font-semibold bg-white border border-slate-100 px-2 py-0.5 rounded-lg text-slate-500">
                      {sub}
                    </span>
                  ))}
                </div>

                {/* Add subcategory */}
                <div className="flex gap-1.5 pt-1.5 border-t border-slate-200/50">
                  <input
                    type="text"
                    placeholder="Adicionar subcategoria..."
                    value={subInput[cat.id] || ''}
                    onChange={(e) => setSubInput({ ...subInput, [cat.id]: e.target.value })}
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xxs font-semibold focus:outline-none focus:border-violet-400"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSub(cat.id);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSub(cat.id)}
                    className="p-1.5 bg-slate-200 hover:bg-violet-600 hover:text-white rounded-lg text-xxs font-bold transition"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

              </div>
            ))}
          </div>
        </div>

        {/* Despesas */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-50">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <ArrowDownRight className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Categorias de Despesas</h3>
              <p className="text-xxs text-slate-400">Saídas e centros de custo e de consumo</p>
            </div>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {despesaCategories.map(cat => (
              <div key={cat.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                    <FolderHeart className="w-3.5 h-3.5 text-rose-500" />
                    {cat.name}
                  </span>
                  
                  {/* Delete category */}
                  <button
                    onClick={() => {
                      if (confirm(`Excluir categoria ${cat.name}? Lançamentos existentes que utilizam ela manterão o nome.`)) {
                        onDeleteCategory(cat.id);
                      }
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subcategories list */}
                <div className="flex flex-wrap gap-1.5">
                  {cat.subcategories.map(sub => (
                    <span key={sub} className="text-xxs font-semibold bg-white border border-slate-100 px-2 py-0.5 rounded-lg text-slate-500">
                      {sub}
                    </span>
                  ))}
                </div>

                {/* Add subcategory */}
                <div className="flex gap-1.5 pt-1.5 border-t border-slate-200/50">
                  <input
                    type="text"
                    placeholder="Adicionar subcategoria..."
                    value={subInput[cat.id] || ''}
                    onChange={(e) => setSubInput({ ...subInput, [cat.id]: e.target.value })}
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xxs font-semibold focus:outline-none focus:border-violet-400"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSub(cat.id);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSub(cat.id)}
                    className="p-1.5 bg-slate-200 hover:bg-violet-600 hover:text-white rounded-lg text-xxs font-bold transition"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
