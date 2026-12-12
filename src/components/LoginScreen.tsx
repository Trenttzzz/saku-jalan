import React, { useState } from 'react';
import { Eye, EyeOff, Play, Sparkles } from 'lucide-react';
import { validateEmail } from '../utils/finance';
import { SakuJalanLogo } from './SakuJalanLogo';

interface LoginScreenProps {
  onLoginEmail: (email: string) => void;
  onLoginDemo: () => void;
}

export function LoginScreen({ onLoginEmail, onLoginDemo }: LoginScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !validateEmail(trimmedEmail)) {
      setError('Masukkan alamat email yang valid (contoh: nama@email.com).');
      return;
    }
    if (password.trim().length < 4) {
      setError('Kata sandi minimal 4 karakter ya.');
      return;
    }

    setError(null);
    onLoginEmail(trimmedEmail);
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col justify-center px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-[420px]">
        {/* Brand Lockup & Editorial Headline */}
        <div className="flex items-center gap-2.5">
          <SakuJalanLogo />
          <span className="font-display text-[20px] leading-[24px] font-bold tracking-[-0.02em] text-on-surface">
            SakuJalan
          </span>
        </div>

        <h1 className="mt-5 font-display text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px] font-bold tracking-[-0.025em] text-on-surface text-balance">
          Catat pengeluaran liburan cukup lewat suara.
        </h1>
        <p className="mt-2.5 text-[14px] leading-[20px] text-on-surface-variant">
          Masuk untuk simpan riwayat perjalanan, multi-dompet, dan tagihan patungan bersama teman.
        </p>

        {/* Email & Password Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 rounded-[14px] bg-surface border border-outline p-5 space-y-4"
        >
          <div>
            <label
              htmlFor="login-email"
              className="block text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase mb-1.5"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="nama@email.com"
              className="w-full rounded-[10px] border border-outline bg-background px-3.5 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant/65 focus:bg-surface focus:border-primary focus:outline-none transition-colors duration-100 ease-out"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="block text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase"
              >
                Kata Sandi
              </label>
              <span className="text-[12px] text-on-surface-variant">
                Tersimpan lokal di perangkat
              </span>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Masukkan kata sandi"
                className="w-full rounded-[10px] border border-outline bg-background pl-3.5 pr-11 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant/65 focus:bg-surface focus:border-primary focus:outline-none transition-colors duration-100 ease-out"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface active:scale-[0.97] transition-all duration-100 ease-out"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-[13px] font-medium text-terracotta">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-full bg-espresso hover:bg-[#2F2D28] active:scale-[0.97] px-5 py-2.5 text-[14px] font-semibold text-on-espresso transition-all duration-100 ease-out"
          >
            {mode === 'login' ? 'Masuk' : 'Buat Akun & Masuk'}
          </button>
        </form>

        {/* Hairline Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-outline" />
          <span className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-on-surface-variant uppercase">
            Atau Langsung Coba
          </span>
          <div className="h-px flex-1 bg-outline" />
        </div>

        {/* Highlighted 1-Click Demo Account Card (Soft Sage Tint) */}
        <div className="rounded-[14px] bg-sage-tint border border-primary/18 p-5">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-4.5 h-4.5 text-primary shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-[16px] leading-[21px] font-semibold text-on-sage-tint">
                Langsung coba tanpa daftar
              </h2>
              <p className="mt-1 text-[13px] leading-[18px] text-on-sage-tint/85">
                Masuk ke simulasi Trip Bali 4 hari lengkap dengan catatan pengeluaran & tagihan split bill.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLoginDemo}
            className="mt-4 w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-primary hover:bg-[#153527] active:scale-[0.97] px-5 py-2.5 text-[14px] font-semibold text-on-primary transition-all duration-100 ease-out"
          >
            <Play className="w-4 h-4 fill-current shrink-0" />
            <span>Coba Akun Demo (Tanpa Daftar)</span>
          </button>
        </div>

        {/* Mode Toggle Footer */}
        <p className="mt-5 text-center text-[13px] text-on-surface-variant">
          {mode === 'login' ? (
            <>
              Baru pertama kali pakai?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className="font-semibold text-primary hover:underline"
              >
                Buat akun baru
              </button>
            </>
          ) : (
            <>
              Sudah pernah masuk?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className="font-semibold text-primary hover:underline"
              >
                Masuk dengan email
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
