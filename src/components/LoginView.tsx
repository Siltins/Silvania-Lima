import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { 
  FileSpreadsheet, 
  Lock, 
  Mail, 
  User, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Loader2, 
  CheckCircle 
} from 'lucide-react';
import { 
  DEFAULT_CATEGORIES, 
  DEFAULT_ACCOUNTS, 
  DEFAULT_CARDS, 
  DEFAULT_INVESTMENTS, 
  DEFAULT_GOALS, 
  DEFAULT_CONFIG, 
  DEFAULT_TRANSACTIONS 
} from '../data/defaultData';

interface LoginViewProps {
  onSuccess: (uid: string, isDemo?: boolean) => void;
}

export default function LoginView({ onSuccess }: LoginViewProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isRegister) {
        // Register new user
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Initialize Firestore data for the brand new user with DEFAULT demo data
        const initialConfig = { ...DEFAULT_CONFIG, username: name || email.split('@')[0] };
        
        await Promise.all([
          setDoc(doc(db, `users/${user.uid}`), {
            uid: user.uid,
            email: user.email || '',
            name: name || email.split('@')[0],
            createdAt: new Date().toISOString(),
            blocked: false
          }),
          setDoc(doc(db, `users/${user.uid}/data/config`), initialConfig),
          setDoc(doc(db, `users/${user.uid}/data/categories`), { list: DEFAULT_CATEGORIES }),
          setDoc(doc(db, `users/${user.uid}/data/accounts`), { list: DEFAULT_ACCOUNTS }),
          setDoc(doc(db, `users/${user.uid}/data/cards`), { list: DEFAULT_CARDS }),
          setDoc(doc(db, `users/${user.uid}/data/investments`), { list: DEFAULT_INVESTMENTS }),
          setDoc(doc(db, `users/${user.uid}/data/goals`), { list: DEFAULT_GOALS }),
          setDoc(doc(db, `users/${user.uid}/data/transactions`), { list: DEFAULT_TRANSACTIONS })
        ]);

        onSuccess(user.uid, false);
      } else {
        // Login existing user
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        onSuccess(user.uid, false);
      }
    } catch (err: any) {
      console.error(err);
      let message = 'Ocorreu um erro ao realizar a autenticação.';
      if (err.code === 'auth/wrong-password') {
        message = 'Senha incorreta. Tente novamente.';
      } else if (err.code === 'auth/user-not-found') {
        message = 'Usuário não encontrado com este e-mail.';
      } else if (err.code === 'auth/email-already-in-use') {
        message = 'Este e-mail já está em uso por outra conta.';
      } else if (err.code === 'auth/weak-password') {
        message = 'A senha deve conter pelo menos 6 caracteres.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Formato de e-mail inválido.';
      } else if (err.code === 'auth/invalid-credential') {
        message = 'Credenciais inválidas. Verifique seu e-mail e senha.';
      } else if (err.code === 'auth/operation-not-allowed') {
        message = 'O provedor de e-mail/senha está desativado no Firebase Console. Por favor, ative-o em Authentication > Sign-in method.';
      } else if (err.message && err.message.includes('permission-denied')) {
        message = 'Erro de gravação no banco de dados (regras do Firestore negadas).';
      } else {
        message = `Erro na autenticação: ${err.message || err.code || err}`;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoMode = () => {
    onSuccess('demo', true);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      {/* Background ambient light effects */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-emerald-600/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-slate-800/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl space-y-6 relative z-10">
        
        {/* Brand Logo */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-violet-500/20">
            <FileSpreadsheet className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-3">
            ApexFin
          </h2>
          <p className="text-slate-400 text-xs max-w-xs">
            Inteligência financeira de alta performance e gestão patrimonial segura.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-700/30">
          <button
            onClick={() => { setIsRegister(false); setError(''); }}
            className={`py-2 text-xs font-semibold rounded-xl transition-all ${
              !isRegister 
                ? 'bg-slate-800 text-white shadow-md' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Entrar
          </button>
          <button
            onClick={() => { setIsRegister(true); setError(''); }}
            className={`py-2 text-xs font-semibold rounded-xl transition-all ${
              isRegister 
                ? 'bg-slate-800 text-white shadow-md' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Criar Conta
          </button>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3.5 rounded-xl text-xs font-semibold text-center animate-fade-in">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-4">
          {isRegister && (
            <div className="space-y-1.5">
              <label className="text-slate-400 text-xxs font-bold uppercase tracking-wider block">Nome Completo</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Seu nome"
                  required={isRegister}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl py-3 pl-11 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-slate-400 text-xxs font-bold uppercase tracking-wider block">E-mail</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="seu-email@exemplo.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl py-3 pl-11 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-400 text-xxs font-bold uppercase tracking-wider block">Senha</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="Sua senha (mín. 6 caracteres)"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl py-3 pl-11 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 active:scale-[0.98] text-white rounded-xl py-3.5 text-xs font-bold shadow-lg shadow-violet-600/10 hover:shadow-violet-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>{isRegister ? 'Registrar e Acessar' : 'Entrar no Painel'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-slate-700/40" />
          <span className="flex-shrink mx-4 text-slate-500 text-xxs uppercase tracking-widest font-bold">ou</span>
          <div className="flex-grow border-t border-slate-700/40" />
        </div>

        {/* Demo button */}
        <button
          onClick={handleDemoMode}
          className="w-full bg-slate-800 border border-slate-700/40 hover:bg-slate-750 text-slate-300 rounded-xl py-3 text-xs font-semibold hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          Acessar como Convidado (Demo Local)
        </button>

        {/* Footer info */}
        <div className="pt-2 text-center flex items-center justify-center gap-1.5 text-slate-500 text-xxs font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Servidor de segurança Cloud Firestore ativo</span>
        </div>
      </div>
    </div>
  );
}
