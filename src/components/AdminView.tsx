import React, { useState, useEffect } from 'react';
import { 
  collection, 
  getDocs, 
  doc, 
  updateDoc 
} from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';
import { db, auth } from '../lib/firebase';
import { 
  Users, 
  Search, 
  ShieldAlert, 
  Ban, 
  Unlock, 
  Clock, 
  RefreshCw, 
  Loader2, 
  ShieldCheck, 
  UserX,
  UserCheck,
  SearchCode,
  Mail,
  Edit2,
  Key,
  X,
  Check
} from 'lucide-react';

interface UserRecord {
  uid: string;
  email: string;
  name: string;
  createdAt: string;
  blocked?: boolean;
}

export default function AdminView() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // States for Editing User Manual Details
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [editEmail, setEditEmail] = useState<string>('');
  const [savingEdit, setSavingEdit] = useState<boolean>(false);
  const [sendingReset, setSendingReset] = useState<boolean>(false);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const list: UserRecord[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        list.push({
          uid: doc.id,
          email: data.email || '',
          name: data.name || '',
          createdAt: data.createdAt || '',
          blocked: !!data.blocked
        });
      });
      // Sort users by createdAt descending
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setUsers(list);
    } catch (err: any) {
      console.error("Erro ao buscar usuários:", err);
      setError("Não foi possível carregar a lista de usuários. Verifique suas permissões no Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleBlock = async (uid: string, currentBlockedStatus: boolean) => {
    const actionText = currentBlockedStatus ? 'DESBLOQUEAR' : 'BLOQUEAR';
    if (!window.confirm(`Tem certeza que deseja ${actionText} o acesso deste usuário?`)) {
      return;
    }

    setUpdatingUid(uid);
    setError(null);
    setSuccessMsg(null);

    try {
      const userRef = doc(db, 'users', uid);
      await updateDoc(userRef, {
        blocked: !currentBlockedStatus
      });

      // Update local state
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, blocked: !currentBlockedStatus } : u));
      setSuccessMsg(`Usuário ${currentBlockedStatus ? 'desbloqueado' : 'bloqueado'} com sucesso!`);
      
      // Auto-clear success message
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      console.error("Erro ao atualizar status do usuário:", err);
      setError("Erro ao atualizar status. Certifique-se de que possui permissão de escrita.");
    } finally {
      setUpdatingUid(null);
    }
  };

  const handleOpenEdit = (user: UserRecord) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingEdit(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const userRef = doc(db, 'users', editingUser.uid);
      await updateDoc(userRef, {
        name: editName,
        email: editEmail
      });

      // Update local state
      setUsers(prev => prev.map(u => u.uid === editingUser.uid ? { ...u, name: editName, email: editEmail } : u));
      setSuccessMsg(`Cadastro de "${editName}" atualizado com sucesso no banco de dados!`);
      setEditingUser(null);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      console.error("Erro ao atualizar dados do usuário:", err);
      setError("Erro ao salvar alterações. Verifique se possui permissões no Firestore.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleSendResetPassword = async () => {
    if (!editingUser) return;
    setSendingReset(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await sendPasswordResetEmail(auth, editEmail);
      setSuccessMsg(`Link para redefinir senha enviado com sucesso para "${editEmail}"!`);
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      console.error("Erro ao enviar reset de senha:", err);
      setError("Não foi possível enviar o e-mail de redefinição. Verifique se o e-mail está cadastrado na autenticação.");
    } finally {
      setSendingReset(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.uid.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalUsers = users.length;
  const activeUsers = users.filter(u => !u.blocked).length;
  const blockedUsers = users.filter(u => u.blocked).length;

  return (
    <div className="space-y-6">
      
      {/* Header Cards Info */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-2xl border border-slate-800 p-6 md:p-8 text-white relative overflow-hidden shadow-lg">
        <div className="absolute top-[-20%] right-[-10%] w-[350px] h-[350px] rounded-full bg-violet-500/10 blur-[100px] pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-violet-400 text-xs font-bold uppercase tracking-widest mb-1">
              <ShieldAlert className="w-4 h-4" />
              <span>Painel de Controle e Vendas</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Administração ApexFin</h1>
            <p className="text-sm text-slate-300 max-w-xl mt-1">
              Controle o acesso de clientes, mude e-mails e nomes manualmente para suporte, redefina senhas e gerencie suspensões instantaneamente.
            </p>
          </div>

          <button
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-2 self-start md:self-auto bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin text-violet-400" /> : <RefreshCw className="w-4 h-4" />}
            <span>Atualizar Painel</span>
          </button>
        </div>

        {/* Stats inside Header */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-800/60 relative z-10">
          <div className="bg-slate-800/40 border border-slate-700/30 rounded-xl p-3.5">
            <p className="text-xxs text-slate-400 font-bold uppercase tracking-wide">Total de Clientes</p>
            <p className="text-lg md:text-2xl font-bold text-white mt-1">{loading ? '...' : totalUsers}</p>
          </div>
          <div className="bg-slate-800/40 border border-slate-700/30 rounded-xl p-3.5">
            <p className="text-xxs text-emerald-400 font-bold uppercase tracking-wide">Acessos Ativos</p>
            <p className="text-lg md:text-2xl font-bold text-emerald-400 mt-1">{loading ? '...' : activeUsers}</p>
          </div>
          <div className="bg-slate-800/40 border border-slate-700/30 rounded-xl p-3.5">
            <p className="text-xxs text-rose-400 font-bold uppercase tracking-wide">Acessos Bloqueados</p>
            <p className="text-lg md:text-2xl font-bold text-rose-400 mt-1">{loading ? '...' : blockedUsers}</p>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm animate-fade-in">
          <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm animate-fade-in">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        
        {/* Search Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Gerenciamento de Assinaturas</h3>
              <p className="text-xxs text-slate-400">Pesquise, filtre e mude permissões de acesso instantaneamente.</p>
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar por nome ou e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500/10 focus:border-violet-500 transition-all text-slate-700"
            />
          </div>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            <p className="text-xs text-slate-400 font-semibold">Carregando base de usuários do Firestore...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto text-slate-300 mb-3">
              <SearchCode className="w-6 h-6" />
            </div>
            <h4 className="text-xs font-bold text-slate-700">Nenhum cliente encontrado</h4>
            <p className="text-xxs text-slate-400 mt-1">Refine seus termos de busca ou certifique-se de que existem cadastros ativos.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/20 text-slate-400 font-bold text-xxs uppercase tracking-wider">
                  <th className="py-4 px-6">Cliente</th>
                  <th className="py-4 px-6">Identificador único (UID)</th>
                  <th className="py-4 px-6">Data de Cadastro</th>
                  <th className="py-4 px-6 text-center">Status de Acesso</th>
                  <th className="py-4 px-6 text-right">Ação Corretiva</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs">
                {filteredUsers.map((user) => {
                  const registerDate = user.createdAt 
                    ? new Date(user.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : 'N/A';

                  return (
                    <tr key={user.uid} className="hover:bg-slate-50/40 transition">
                      
                      {/* Name & Email */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs uppercase ${
                            user.blocked 
                              ? 'bg-rose-50 text-rose-700 border border-rose-100' 
                              : 'bg-violet-50 text-violet-700 border border-violet-100'
                          }`}>
                            {user.name ? user.name.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0,2) : 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{user.name || 'Sem Nome'}</p>
                            <p className="text-xxs text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                              <Mail className="w-3 h-3 text-slate-300" />
                              <span>{user.email}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* UID */}
                      <td className="py-4 px-6 font-mono text-slate-400 text-xxs select-all">
                        {user.uid}
                      </td>

                      {/* Registration date */}
                      <td className="py-4 px-6 text-slate-500">
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Clock className="w-3.5 h-3.5 text-slate-300" />
                          <span>{registerDate}</span>
                        </div>
                      </td>

                      {/* Access Status Badge */}
                      <td className="py-4 px-6 text-center">
                        {user.blocked ? (
                          <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-100 text-xxs font-bold px-2.5 py-1 rounded-full">
                            <UserX className="w-3.5 h-3.5" />
                            <span>Bloqueado</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-100 text-xxs font-bold px-2.5 py-1 rounded-full">
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Ativo e Regular</span>
                          </span>
                        )}
                      </td>

                      {/* Action buttons */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEdit(user)}
                            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xxs font-bold cursor-pointer transition active:scale-[0.98]"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                            <span>Editar</span>
                          </button>

                          <button
                            onClick={() => handleToggleBlock(user.uid, !!user.blocked)}
                            disabled={updatingUid === user.uid}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-bold tracking-tight shadow-sm cursor-pointer transition active:scale-[0.98] ${
                              user.blocked
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100'
                                : 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-100'
                            } disabled:opacity-50`}
                          >
                            {updatingUid === user.uid ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : user.blocked ? (
                              <>
                                <Unlock className="w-3.5 h-3.5" />
                                <span>Ativar</span>
                              </>
                            ) : (
                              <>
                                <Ban className="w-3.5 h-3.5" />
                                <span>Bloquear</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Warning Policy Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-100 text-xxs text-slate-500 leading-relaxed flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <span>
            <strong>Política de Segurança:</strong> As alterações de status têm efeito imediato na próxima solicitação ou recarregamento de página do cliente. A suspensão encerra instantaneamente a sessão ativa do usuário e o redireciona de volta à tela de login com o bloqueio em vigor.
          </span>
        </div>

      </div>

      {/* Manual Details & Password Recovery Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden transform transition-all animate-scale-up">
            
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-violet-400" />
                <h3 className="font-bold text-sm">Editar Cadastro do Cliente</h3>
              </div>
              <button 
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Form */}
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-slate-500 text-xxs font-bold uppercase tracking-wider block">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium"
                  placeholder="Nome do cliente"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500 text-xxs font-bold uppercase tracking-wider block">Endereço de E-mail</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium"
                  placeholder="email@exemplo.com"
                />
                <p className="text-xxs text-slate-400 leading-relaxed font-medium">
                  * Alterar o e-mail no Firestore permite que você preste suporte mudando os dados do cadastro. O cliente continuará logando com o e-mail original da compra.
                </p>
              </div>

              {/* Password Recovery Option */}
              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 space-y-2.5 mt-2">
                <div className="flex items-center gap-2 text-indigo-800">
                  <Key className="w-4 h-4" />
                  <span className="font-bold text-xxs uppercase tracking-wider">Recuperação de Acesso</span>
                </div>
                <p className="text-xxs text-indigo-700 leading-relaxed">
                  O cliente esqueceu a senha ou não tem acesso? Você pode enviar um link de redefinição de senha oficial e seguro para o e-mail dele.
                </p>
                <button
                  type="button"
                  onClick={handleSendResetPassword}
                  disabled={sendingReset}
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3 py-2 text-xxs font-bold shadow-sm transition active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {sendingReset ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Mail className="w-3.5 h-3.5" />
                  )}
                  <span>Enviar E-mail de Recuperação</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-violet-600/10 hover:shadow-violet-600/20 transition active:scale-[0.98] flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {savingEdit ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>Salvar Alterações</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
