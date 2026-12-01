'use client';

import React, { useEffect, useState } from 'react';
import { Award, BadgeCheck, Crown, Medal, MessageCircle, Shield, Trophy, User, X } from 'lucide-react';
import { subscribeLeaderboardUsers } from '../lib/firebaseService';

export default function LeaderboardModal({
  open,
  onClose,
  currentUser,
  onStartDirectChat,
  isEn = false,
}) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const unsub = subscribeLeaderboardUsers((list) => {
      setUsers(list);
      setLoading(false);
    });
    return () => unsub?.();
  }, [open]);

  if (!open) return null;

  const myRank = currentUser
    ? users.findIndex((u) => u.uid === currentUser.uid) + 1
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-3xl h-[100dvh] sm:h-auto sm:max-h-[88vh] rounded-none sm:rounded-2xl border-0 sm:border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161f33]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate">
                {isEn ? 'Programming Mastery Leaderboard' : 'لوحة المتصدرين — الأفضل في المستوى البرمجي'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {isEn
                  ? 'Live ranking synced via Firebase based on XP, levels, and completed languages'
                  : 'ترتيب مباشر عبر Firebase حسب نقاط الخبرة والمستويات واللغات المكتملة'}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="leaderboard-close-btn"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{isEn ? 'Exit' : 'خروج'}</span>
          </button>
        </div>

        {/* My Rank Banner */}
        {currentUser && (
          <div className="px-5 py-2.5 bg-sky-500/10 border-b border-sky-500/20 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-sky-600 dark:text-sky-300">
              <span>{isEn ? 'Your Current Rank:' : 'ترتيبك الحالي:'}</span>
              <span className="px-2 py-0.5 rounded bg-sky-600 text-white font-mono">
                #{myRank > 0 ? myRank : '-'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 font-mono">
              <span>Lvl {currentUser.level || 1}</span>
              <span className="text-amber-500 font-bold">{currentUser.xp || 0} XP</span>
            </div>
          </div>
        )}

        {/* List */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-2.5">
          {loading ? (
            <div className="text-center py-12 text-xs text-slate-500">
              {isEn ? 'Loading rankings from Firebase...' : 'جاري تحميل الترتيب المباشر...'}
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500">
              {isEn ? 'No ranked developers yet. Sign in and solve levels to appear first!' : 'لا يوجد متنافسون بعد. سجّل دخولك وابدأ بحل المستويات لتتصدر القائمة!'}
            </div>
          ) : (
            users.map((u, idx) => {
              const rank = idx + 1;
              const isMe = currentUser?.uid === u.uid;
              return (
                <div
                  key={u.uid}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
                    rank === 1
                      ? 'border-amber-400/60 bg-amber-500/10'
                      : rank === 2
                        ? 'border-slate-400/50 bg-slate-500/10'
                        : rank === 3
                          ? 'border-orange-500/40 bg-orange-500/10'
                          : isMe
                            ? 'border-sky-500/50 bg-sky-500/10'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm shrink-0">
                      {rank === 1 ? (
                        <Crown className="w-5 h-5 text-amber-400" />
                      ) : rank === 2 ? (
                        <Medal className="w-5 h-5 text-slate-300" />
                      ) : rank === 3 ? (
                        <Medal className="w-5 h-5 text-orange-400" />
                      ) : (
                        <span className="text-slate-500">#{rank}</span>
                      )}
                    </div>

                    <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0">
                      {u.photoURL ? (
                        <img src={u.photoURL} alt={u.displayName} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-4 h-4 text-slate-400" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-bold truncate">{u.displayName}</span>
                        {(u.isVerified || u.isAdmin) && (
                          <BadgeCheck
                            className="w-4 h-4 text-sky-500 shrink-0"
                            title={isEn ? 'Verified' : 'حساب موثّق'}
                          />
                        )}
                        {u.isAdmin && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-bold">
                            <Shield className="w-2.5 h-2.5" />
                            {isEn ? 'Admin' : 'المدير'}
                          </span>
                        )}
                        {isMe && (
                          <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400 text-[10px] font-bold">
                            {isEn ? 'You' : 'أنت'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{isEn ? `Level ${u.level || 1}` : `المستوى ${u.level || 1}`}</span>
                        <span>·</span>
                        <span>
                          {u.levelsCompletedCount || 0} {isEn ? 'lessons' : 'درس'}
                        </span>
                        {(u.certificatesCount || 0) > 0 && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                              <Award className="w-3 h-3" />
                              {u.certificatesCount} {isEn ? 'certs' : 'شهادة'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 font-mono text-xs font-bold">
                      {u.xp || 0} XP
                    </div>
                    {currentUser && !isMe && onStartDirectChat && (
                      <button
                        type="button"
                        onClick={() => {
                          onStartDirectChat(u);
                          onClose();
                        }}
                        title={isEn ? 'Send private message' : 'مراسلة خاصة'}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-sky-500 text-sky-500 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
