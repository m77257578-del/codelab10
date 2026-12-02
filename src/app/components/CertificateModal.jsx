'use client';

import React from 'react';
import { Award, CheckCircle2, Download, Printer, Sparkles, X } from 'lucide-react';

export default function CertificateModal({ open, onClose, certificate, isEn = false }) {
  if (!open || !certificate) return null;

  const formattedDate = certificate.issuedAt
    ? new Date(certificate.issuedAt).toLocaleDateString(isEn ? 'en-US' : 'ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString();

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 960;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 1400, 960);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#13203c');
    grad.addColorStop(1, '#091122');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1400, 960);

    // Outer & Inner Gold Borders
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, 1328, 888);
    ctx.strokeStyle = 'rgba(234, 179, 8, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, 1288, 848);

    // Corner accents
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CODELAB IDE · OFFICIAL MASTERY CERTIFICATE', 700, 150);

    ctx.fillStyle = '#eab308';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('CERTIFICATE OF MASTERY', 700, 240);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '26px sans-serif';
    ctx.fillText('This certifies that', 700, 325);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 60px sans-serif';
    ctx.fillText(certificate.userName || 'CodeLab Developer', 700, 415);

    // Divider line
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(420, 445);
    ctx.lineTo(980, 445);
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '26px sans-serif';
    ctx.fillText('has successfully completed all mastery levels & exams for', 700, 515);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 50px monospace';
    ctx.fillText(String(certificate.langLabel || certificate.langId || '').toUpperCase(), 700, 595);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '22px sans-serif';
    ctx.fillText(
      `Levels Completed: ${certificate.totalLevels || 'All'}   |   Total XP: ${certificate.xpEarned || 0}`,
      700,
      665
    );

    // Footer metadata
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '20px monospace';
    ctx.fillText(`Issued: ${formattedDate}`, 120, 810);
    ctx.fillText(`Verification ID: ${certificate.verificationCode}`, 120, 845);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#eab308';
    ctx.font = 'bold 26px serif';
    ctx.fillText('CodeLab Academy', 1280, 815);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px sans-serif';
    ctx.fillText('Verified Digital Credential', 1280, 845);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `CodeLab-Certificate-${certificate.langId}.png`;
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full min-w-0 max-w-full sm:max-w-2xl max-h-[88dvh] sm:h-auto sm:max-h-[92vh] rounded-xl sm:rounded-2xl bg-[#0f172a] border-2 border-amber-400/60 shadow-2xl overflow-hidden text-white flex flex-col"
      >
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-[#161f33] border-b border-slate-800">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm min-w-0">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {isEn ? 'Congratulations! Language Mastery Certificate' : 'تهانينا! شهادة إتمام اللغة البرمجية'}
            </span>
          </div>
          <button
            type="button"
            data-testid="certificate-close-btn"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold shrink-0"
          >
            <X className="w-4 h-4" />
            <span>{isEn ? 'Exit' : 'خروج'}</span>
          </button>
        </div>

        {/* Certificate Body */}
        <div className="p-4 sm:p-8 flex-1 min-h-0 overflow-y-auto flex items-center justify-center">
          <div className="relative rounded-xl border-2 border-amber-400/70 bg-gradient-to-br from-[#0f172a] via-[#172554]/50 to-[#090d16] p-6 sm:p-8 text-center space-y-5 shadow-inner">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-[11px] font-mono uppercase tracking-widest">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>CodeLab Official Credential</span>
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-300 tracking-wide">
                {isEn ? 'CERTIFICATE OF MASTERY' : 'شهادة إتقان معتمدة'}
              </h3>
              <p className="text-xs text-slate-400">
                {isEn ? 'This certifies that' : 'يشهد نظام CodeLab IDE بأن المطور'}
              </p>
            </div>

            <div className="flex flex-col items-center gap-2">
              {certificate.userPhoto && (
                <img
                  src={certificate.userPhoto}
                  alt={certificate.userName}
                  className="w-16 h-16 rounded-full object-cover border-2 border-amber-400 shadow-lg"
                />
              )}
              <div className="text-2xl sm:text-3xl font-bold text-white border-b-2 border-sky-500/50 pb-1 px-6">
                {certificate.userName}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              {isEn
                ? 'has successfully completed all training levels, drills, and mastery examinations for:'
                : 'قد أتمّ بنجاح جميع المستويات التدريبية والاختبارات البرمجية في لغة:'}
            </p>

            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xl font-bold font-mono">
              <CheckCircle2 className="w-5 h-5" />
              <span dir="ltr">{certificate.langLabel}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-700/60 text-[11px] text-slate-400">
              <div>
                <div className="text-slate-500">{isEn ? 'Issued Date' : 'تاريخ الإصدار'}</div>
                <div className="text-slate-200 font-medium">{formattedDate}</div>
              </div>
              <div>
                <div className="text-slate-500">{isEn ? 'Levels' : 'المستويات'}</div>
                <div className="text-slate-200 font-mono font-bold">{certificate.totalLevels || '100%'}</div>
              </div>
              <div>
                <div className="text-slate-500">{isEn ? 'Verification Code' : 'رمز التحقق'}</div>
                <div className="text-amber-300 font-mono font-bold" dir="ltr">
                  {certificate.verificationCode}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 mt-5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
            >
              <Printer className="w-4 h-4" />
              <span>{isEn ? 'Print' : 'طباعة'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow"
            >
              <Download className="w-4 h-4" />
              <span>{isEn ? 'Download PNG Certificate' : 'تحميل الشهادة PNG'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
