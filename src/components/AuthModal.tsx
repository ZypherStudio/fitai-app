import React, { useState } from 'react';
import { Lock, Mail, User, X } from 'lucide-react';
import { AuthUser, loginAccount, registerAccount } from '../services/authService';
import { BrandLogo } from './BrandLogo';

interface AuthModalProps {
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (user: AuthUser, isNewAccount: boolean) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode = 'register',
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      const res = registerAccount({ name, email, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onSuccess(res.user, true);
    } else {
      const res = loginAccount({ email, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onSuccess(res.user, false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center">
      <div className="w-full max-w-[420px] bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <BrandLogo size="sm" />
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        <div>
          <h2 className="text-xl font-extrabold text-gray-900">
            {mode === 'register' ? 'Hesabını Oluştur' : 'Tekrar Hoş Geldin'}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {mode === 'register'
              ? 'Diyet, kilo ve antrenman verilerin hesabında güvenle saklansın.'
              : 'Kaldığın yerden devam etmek için giriş yap.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-2xl bg-[#F6F7F9] border border-gray-200">
              <User className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Adın Soyadın"
                className="w-full bg-transparent text-xs font-semibold focus:outline-none"
              />
            </div>
          )}

          <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-2xl bg-[#F6F7F9] border border-gray-200">
            <Mail className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-posta adresin"
              className="w-full bg-transparent text-xs font-semibold focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-2xl bg-[#F6F7F9] border border-gray-200">
            <Lock className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Şifre (en az 4 karakter)"
              className="w-full bg-transparent text-xs font-semibold focus:outline-none"
            />
          </div>

          {error && (
            <div className="p-3 rounded-2xl bg-red-50 text-red-600 text-xs font-semibold">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-[#F05273] hover:bg-[#e04163] text-white font-bold text-sm shadow-[0_10px_24px_rgba(240,82,115,0.28)] cursor-pointer"
          >
            {mode === 'register' ? 'Kayıt Ol ve Başla' : 'Giriş Yap'}
          </button>
        </form>

        <div className="text-center text-xs text-gray-500">
          {mode === 'register' ? (
            <>
              Zaten hesabın var mı?{' '}
              <button
                onClick={() => {
                  setError('');
                  setMode('login');
                }}
                className="font-bold text-[#F05273] cursor-pointer"
              >
                Giriş Yap
              </button>
            </>
          ) : (
            <>
              Hesabın yok mu?{' '}
              <button
                onClick={() => {
                  setError('');
                  setMode('register');
                }}
                className="font-bold text-[#F05273] cursor-pointer"
              >
                Kayıt Ol
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
