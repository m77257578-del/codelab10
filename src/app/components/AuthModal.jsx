import React, { useState } from 'react';
import { Shield, User, Lock, LogIn, UserPlus, CheckCircle, Award, Sparkles, AlertCircle } from 'lucide-react';
import { auth, db, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, doc, setDoc, getDoc, serverTimestamp } from '../lib/firebase';

export default function AuthModal({ isOpen, onClose, onLoginSuccess, isEn }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      setError(isEn ? 'Please enter username and password' : 'يرجى إدخال اسم المستخدم وكلمة المرور');
      setLoading(false);
      return;
    }

    // Admin login check: Mahmoud Medhat / 100100 (hidden / secret rule)
    if (cleanUsername === 'محمود مدحت' || cleanUsername.toLowerCase() === 'mahmoud medhat' || cleanUsername === '100100') {
      if (password === '100100') {
        const adminUser = {
          uid: 'admin_mahmoud_medhat_100100',
          displayName: 'محمود مدحت (المدير)',
          email: 'mahmoud.medhat@codelab.admin',
          isAdmin: true,
          level: 100,
          xp: 99999
        };
        onLoginSuccess(adminUser);
        setLoading(false);
        onClose();
        return;
      }
    }

    // Standard Firebase Auth using a synthesized email format for username
    const synthesizedEmail = `${cleanUsername.toLowerCase().replace(/[^a-z0-9]/g, '_')}@codelab.user`;

    try {
      if (isSignUp) {
        const cred = await createUserWithEmailAndPassword(auth, synthesizedEmail, password);
        await updateProfile(cred.user, { displayName: cleanUsername });
        const userDocRef = doc(db, 'users', cred.user.uid);
        await setDoc(userDocRef, {
          uid: cred.user.uid,
          displayName: cleanUsername,
          email: synthesizedEmail,
          level: 1,
          xp: 0,
          completedLanguages: [],
          createdAt: serverTimestamp(),
          isAdmin: false
        }, { merge: true });
        onLoginSuccess({
          uid: cred.user.uid,
          displayName: cleanUsername,
          email: synthesizedEmail,
          isAdmin: false,
          level: 1,
          xp: 0
        });
      } else {
        let cred;
        try {
          cred = await signInWithEmailAndPassword(auth, synthesizedEmail, password);
        } catch (signInErr) {
          // Auto-fallback register if user doesn't exist yet
          cred = await createUserWithEmailAndPassword(auth, synthesizedEmail, password);
          await updateProfile(cred.user, { displayName: cleanUsername });
          const userDocRef = doc(db, 'users', cred.user.uid);
          await setDoc(userDocRef, {
            uid: cred.user.uid,
            displayName: cleanUsername,
            email: synthesizedEmail,
            level: 1,
            xp: 0,
            completedLanguages: [],
            createdAt: serverTimestamp(),
            isAdmin: false
          }, { merge: true });
        }

        const userDocRef = doc(db, 'users', cred.user.uid);
        const snap = await getDoc(userDocRef);
        const userData = snap.exists() ? snap.data() : { level: 1, xp: 0 };

        onLoginSuccess({
          uid: cred.user.uid,
          displayName: cleanUsername,
          email: synthesizedEmail,
          isAdmin: false,
          level: userData.level || 1,
          xp: userData.xp || 0
        });
      }
      setLoading(false);
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.message || (isEn ? 'Authentication failed' : 'فشل تسجيل الدخول، تحقق من البيانات'));
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="w-full max-w-md rounded-2xl bg-[#1e1e1e] border border-[#333333] shadow-2xl overflow-hidden text-white p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#007acc]/20 text-[#007acc] mb-1">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            {isEn ? 'Welcome to Codelab IDE' : 'تسجيل الدخول إلى محرر كودلاب'}
          </h2>
          <p className="text-xs text-[#9d9d9d]">
            {isEn ? 'Enter your username and password to start coding & competing' : 'أدخل اسم المستخدم وكلمة المرور لبدء التعلم وكسب النقاط'}
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#cccccc]">
              {isEn ? 'Username' : 'اسم المستخدم'}
            </label>
            <div className="relative">
              <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#858585]" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={isEn ? 'e.g. AhmedCoder' : 'مثال: AhmedCoder'}
                className="w-full bg-[#2d2d2d] border border-[#3c3c3c] rounded-xl px-4 py-2.5 pr-10 text-sm text-white placeholder-[#656565] focus:outline-none focus:border-[#007acc]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#cccccc]">
              {isEn ? 'Password' : 'كلمة المرور'}
            </label>
            <div className="relative">
              <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#858585]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#2d2d2d] border border-[#3c3c3c] rounded-xl px-4 py-2.5 pr-10 text-sm text-white placeholder-[#656565] focus:outline-none focus:border-[#007acc]"
              />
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
          <span>{isSignUp ? (isEn ? 'Already have an account?' : 'لديك حساب بالفعل؟') : (isEn ? "Don't have an account?" : 'ليس لديك حساب؟')}</span>
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[#007acc] hover:underline font-semibold"
          >
            {isSignUp ? (isEn ? 'Sign In' : 'تسجيل الدخول') : (isEn ? 'Create Account' : 'إنشاء حساب جديد')}
          </button>
        </div>
      </div>
    </div>
  );
}
