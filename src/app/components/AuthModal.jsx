'use client';

import React, { useEffect, useState } from 'react';
import {
  User,
  Lock,
  Mail,
  LogIn,
  UserPlus,
  Sparkles,
  AlertCircle,
  Camera,
  Eye,
  EyeOff,
  X,
  Trash2,
} from 'lucide-react';
import {
  compressAvatarImage,
  loginUserAccount,
  registerUserAccount,
} from '../lib/firebaseService';

function suggestEmailTypoFix(raw = '') {
  const trimmed = String(raw || '').trim();
  const lower = trimmed.toLowerCase();
  const map = [
    [/@gmai\.com$/i, '@gmail.com'],
    [/@gmial\.com$/i, '@gmail.com'],
    [/@gmal\.com$/i, '@gmail.com'],
    [/@gmaill\.com$/i, '@gmail.com'],
    [/@gmail\.co$/i, '@gmail.com'],
    [/@hotmal\.com$/i, '@hotmail.com'],
    [/@yaho\.com$/i, '@yahoo.com'],
    [/@outlok\.com$/i, '@outlook.com'],
  ];
  for (const [re, replacement] of map) {
    if (re.test(lower)) {
      return trimmed.replace(re, replacement);
    }
  }
  return '';
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess, isEn }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [photoURL, setPhotoURL] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsSignUp(false);
      setError('');
      setPassword('');
      setShowPassword(false);
      setPhotoURL('');
      fetch('/api/auth/credentials').catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatarImage(file);
      setPhotoURL(compressed);
      setError('');
    } catch {
      setError(isEn ? 'Could not process selected image' : 'تعذر قراءة الصورة المختارة');
    }
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!displayName.trim() || !email.trim() || !password) {
          setError(isEn ? 'Please fill in name, email, and password' : 'يرجى إدخال الاسم والبريد الإلكتروني وكلمة المرور');
          setLoading(false);
          return;
        }
        const trimmedEmail = email.trim().toLowerCase();
        if (/@(gmai|gmial|gmal|gmail\.co|hotmal|yaho)\.com$/i.test(trimmedEmail)) {
          setError(
            isEn
              ? 'Please double-check your email domain (did you mean @gmail.com / @hotmail.com / @yahoo.com?)'
              : 'تأكد من كتابة البريد الإلكتروني بشكل صحيح (مثال: @gmail.com بدلاً من خطأ مطبعي)'
          );
          setLoading(false);
          return;
        }
        const user = await registerUserAccount({
          displayName: displayName.trim(),
          email: email.trim(),
          password,
          photoURL,
        });
        setDisplayName('');
        setEmail('');
        setPassword('');
        setPhotoURL('');
        setIsSignUp(false);
        onLoginSuccess(user);
        onClose();
      } else {
        if (!email.trim() || !password) {
          setError(isEn ? 'Please enter email and password' : 'يرجى إدخال البريد الإلكتروني وكلمة المرور');
          setLoading(false);
          return;
        }
        const user = await loginUserAccount({
          email: email.trim(),
          password,
        });
        setEmail('');
        setPassword('');
        onLoginSuccess(user);
        onClose();
      }
    } catch (err) {
      const msg = String(err?.message || '');
      if (msg.startsWith('USER_BANNED')) {
        const reason = msg.split(':').slice(1).join(':').trim();
        setError(
          isEn
            ? `Your account has been suspended by the administrator${reason ? `: ${reason}` : '.'}`
            : `تم حظر حسابك من قِبل الإدارة${reason ? `: ${reason}` : '.'}`
        );
      } else if (msg === 'EMAIL_EXISTS') {
        setError(isEn ? 'This email is already registered' : 'هذا البريد الإلكتروني مسجل بالفعل');
      } else if (msg === 'INVALID_CREDENTIALS') {
        const typoFix = suggestEmailTypoFix(email);
        if (typoFix) {
          setError(
            isEn
              ? `Check your email spelling — did you mean ${typoFix}?`
              : `تأكد من كتابة البريد الإلكتروني بشكل صحيح — هل تقصد ${typoFix}؟`
          );
        } else {
          setError(isEn ? 'Invalid email or password' : 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
        }
      } else if (msg === 'QUOTA_EXCEEDED' || msg.includes('resource-exhausted') || msg.toLowerCase().includes('quota')) {
        setError(
          isEn
            ? 'Daily database write quota exceeded. Quota resets daily at midnight Pacific Time.'
            : 'تم تجاوز الحد اليومي للكتابة في قاعدة البيانات المجانية. يتم تجديد الحصة يومياً عند منتصف الليل (بتوقيت المحيط الهادئ).'
        );
      } else if (msg === 'AUTH_TIMEOUT') {
        setError(
          isEn
            ? 'Connection timed out. Please check your internet connection and try again.'
            : 'انتهت مهلة الاتصال بالخادم، تحقق من الإنترنت وحاول مرة أخرى.'
        );
      } else if (msg.includes('Invalid email')) {
        setError(isEn ? 'Please enter a valid email address' : 'يرجى إدخال بريد إلكتروني صحيح');
      } else if (msg.includes('at least 4')) {
        setError(isEn ? 'Password must be at least 4 characters' : 'كلمة المرور يجب أن تكون 4 أحرف على الأقل');
      } else {
        setError(isEn ? 'Authentication failed, please try again' : 'تعذر تسجيل الدخول، تحقق من البيانات وحاول مجدداً');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full min-w-0 max-w-full sm:max-w-md max-h-[88dvh] sm:h-auto sm:max-h-[92vh] rounded-2xl bg-[#1e1e1e] border border-[#333333] shadow-2xl overflow-y-auto text-white p-5 sm:p-7 space-y-5 flex flex-col justify-start sm:justify-center"
      >
        <button
          type="button"
          data-testid="auth-close-btn"
          onClick={onClose}
          className="absolute top-4 end-4 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold"
          aria-label={isEn ? 'Close' : 'إغلاق'}
        >
          <X className="w-4 h-4" />
          <span>{isEn ? 'Exit' : 'خروج'}</span>
        </button>

        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-13 h-13 rounded-2xl bg-[#007acc]/20 text-[#007acc] mb-1">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">
            {isSignUp
              ? isEn
                ? 'Create CodeLab Account'
                : 'إنشاء حساب جديد في كود لاب'
              : isEn
                ? 'Sign In to CodeLab IDE'
                : 'تسجيل الدخول إلى كود لاب'}
          </h2>
          <p className="text-xs text-[#9d9d9d]">
            {isSignUp
              ? isEn
                ? 'Enter your name, email, password, and optional avatar'
                : 'أدخل اسمك وبريدك الإلكتروني وكلمة المرور وصورتك الشخصية'
              : isEn
                ? 'Enter your email (or name) and password to sync progress & projects'
                : 'أدخل البريد الإلكتروني (أو الاسم) وكلمة المرور لمزامنة مشاريعك ومستواك'}
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <>
              {/* Profile Photo Upload */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative">
                  <label className="cursor-pointer group block">
                    <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-dashed border-[#444] group-hover:border-[#007acc] bg-[#252526] flex items-center justify-center transition-colors">
                      {photoURL ? (
                        <img src={photoURL} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <Camera className="w-6 h-6 text-[#858585] group-hover:text-[#007acc]" />
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                  {photoURL && (
                    <button
                      type="button"
                      onClick={() => setPhotoURL('')}
                      className="absolute -bottom-1 -end-1 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow hover:bg-rose-500"
                      title={isEn ? 'Remove photo' : 'حذف الصورة'}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <span className="text-[11px] text-[#9d9d9d]">
                  {isEn ? 'Tap to choose profile photo (optional)' : 'اضغط لاختيار صورة بروفايل شخصية (اختياري)'}
                </span>
              </div>

              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#cccccc]">
                  {isEn ? 'Full Name' : 'الاسم'}
                </label>
                <div className="relative">
                  <User className="absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#858585]" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={isEn ? 'e.g. Ahmed Ali' : 'مثال: أحمد علي'}
                    className="w-full bg-[#2d2d2d] border border-[#3c3c3c] rounded-xl px-4 py-2.5 pe-10 text-sm text-white placeholder-[#656565] focus:outline-none focus:border-[#007acc]"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email (or Name on Sign In) */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#cccccc]">
              {isSignUp
                ? isEn
                  ? 'Email Address'
                  : 'البريد الإلكتروني'
                : isEn
                  ? 'Email Address or Name'
                  : 'البريد الإلكتروني أو الاسم'}
            </label>
            <div className="relative" dir="ltr">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#858585] pointer-events-none" />
              <input
                type="text"
                inputMode="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isSignUp ? 'name@example.com' : 'name@example.com'}
                className="w-full bg-[#2d2d2d] border border-[#3c3c3c] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#656565] focus:outline-none focus:border-[#007acc]"
              />
            </div>
            {suggestEmailTypoFix(email) && (
              <button
                type="button"
                onClick={() => {
                  setEmail(suggestEmailTypoFix(email));
                  setError('');
                }}
                className="w-full text-start px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs hover:bg-amber-500/25 transition-colors"
              >
                {isEn
                  ? `Did you mean ${suggestEmailTypoFix(email)}? Tap to fix`
                  : `هل تقصد ${suggestEmailTypoFix(email)}؟ اضغط للتصحيح التلقائي`}
              </button>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#cccccc]">
              {isEn ? 'Password' : 'كلمة المرور'}
            </label>
            <div className="relative" dir="ltr">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#858585] pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                required
                data-testid="auth-password-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#2d2d2d] border border-[#3c3c3c] rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-[#656565] focus:outline-none focus:border-[#007acc]"
              />
              <button
                type="button"
                data-testid="auth-toggle-password-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? (isEn ? 'Hide password' : 'إخفاء كلمة المرور') : isEn ? 'Show password' : 'إظهار كلمة المرور'}
                title={showPassword ? (isEn ? 'Hide password' : 'إخفاء كلمة المرور') : isEn ? 'Show password' : 'إظهار كلمة المرور'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9d9d9d] hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#007acc] hover:bg-[#1f8ad2] text-white font-semibold text-sm transition-all shadow-lg shadow-[#007acc]/25 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            ) : isSignUp ? (
              <>
                <UserPlus className="w-4 h-4" />
                <span>{isEn ? 'Create Account' : 'إنشاء حساب جديد'}</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>{isEn ? 'Sign In' : 'تسجيل الدخول'}</span>
              </>
            )}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-[#9d9d9d] pt-2 border-t border-[#2d2d2d]">
          <span>
            {isSignUp
              ? isEn
                ? 'Already have an account?'
                : 'لديك حساب بالفعل؟'
              : isEn
                ? "Don't have an account?"
                : 'ليس لديك حساب؟'}
          </span>
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="text-[#38bdf8] hover:underline font-semibold"
          >
            {isSignUp
              ? isEn
                ? 'Sign In'
                : 'تسجيل الدخول'
              : isEn
                ? 'Create Account'
                : 'إنشاء حساب جديد'}
          </button>
        </div>
      </div>
    </div>
  );
}
