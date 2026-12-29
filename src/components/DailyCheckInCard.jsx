import React, { useState } from 'react';
import { Check, CheckCircle2, HeartHandshake, LifeBuoy, Share2 } from 'lucide-react';
import { getTodayKey } from '../utils/chime';

function getLast7Days(locale) {
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const key = `${year}-${month}-${day}`;
    let shortDay = '';
    try {
      shortDay = d.toLocaleDateString(locale, { weekday: 'short' }).slice(0, 3);
    } catch {
      shortDay = d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2);
    }
    days.push({ key, shortDay, isToday: i === 0 });
  }
  return days;
}

export default function DailyCheckInCard({
  checkInDates,
  onCheckIn,
  onReportNotWell,
  locale,
  takenCount,
  totalMeds,
  t,
}) {
  const [needsHelpNotice, setNeedsHelpNotice] = useState(false);
  const [shareStatus, setShareStatus] = useState('');

  const todayKey = getTodayKey();
  const isCheckedInToday = checkInDates.includes(todayKey);

  let todayFormatted = '';
  try {
    todayFormatted = new Date().toLocaleDateString(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    todayFormatted = new Date().toDateString();
  }

  const last7Days = getLast7Days(locale);

  const handleNotWellClick = () => {
    setNeedsHelpNotice(true);
    if (onReportNotWell) {
      onReportNotWell();
    }
  };

  const handleShareUpdate = async () => {
    const summary = `CareEase (${todayFormatted}): ${t('checkedInToday')} (${takenCount}/${totalMeds})`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'CareEase', text: summary });
        setShareStatus(t('copiedMsg'));
        setTimeout(() => setShareStatus(''), 3000);
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(summary);
      setShareStatus(t('copiedMsg'));
    } catch {
      setShareStatus(t('copiedMsg'));
    }
    setTimeout(() => setShareStatus(''), 3500);
  };

  return (
    <section
      id="card-daily-checkin"
      aria-labelledby="heading-daily-checkin"
      className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-7 shadow-[0_8px_28px_-8px_rgba(15,23,42,0.12)]"
    >
      <div className="flex items-center gap-3.5 mb-5">
        <div className="w-14 h-14 rounded-2xl bg-emerald-800 text-white flex items-center justify-center shrink-0 shadow-sm">
          <HeartHandshake className="w-7 h-7" aria-hidden="true" />
        </div>
        <div>
          <h2 id="heading-daily-checkin" className="text-[26px] font-bold text-slate-900 leading-tight">
            {t('checkInTitle')}
          </h2>
          <p className="text-[20px] text-slate-800">{t('checkInSubtitle')}</p>
        </div>
      </div>

      {isCheckedInToday ? (
        <div
          id="checkin-confirmed"
          role="status"
          aria-live="polite"
          className="rounded-2xl bg-emerald-50 border-2 border-emerald-800 p-5 text-slate-900 space-y-4"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-9 h-9 text-emerald-800 shrink-0" aria-hidden="true" />
              <p className="text-[24px] font-bold text-emerald-950">{t('checkedInToday')}</p>
            </div>
            <p className="text-[20px] font-bold text-slate-900">
              {t('loggedLabel')}: {todayFormatted}
            </p>
            <p className="text-[20px] text-slate-800 mt-1">
              {t('totalCheckIns')}: <span className="font-bold">{checkInDates.length}</span>
            </p>
          </div>

          <button
            id="btn-share-checkin"
            type="button"
            onClick={handleShareUpdate}
            className="w-full min-h-[56px] px-4 py-3 rounded-xl bg-white hover:bg-emerald-100 border-2 border-emerald-800 text-emerald-950 font-bold text-[20px] flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Share2 className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>{shareStatus || t('shareUpdate')}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <button
            id="btn-feeling-good"
            type="button"
            onClick={() => {
              setNeedsHelpNotice(false);
              onCheckIn();
            }}
            className="w-full min-h-[76px] px-6 py-4 rounded-2xl bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 active:scale-[0.99] border-2 border-emerald-950 text-white font-bold text-[24px] flex items-center justify-center gap-3 transition-all duration-150 cursor-pointer shadow-xs"
          >
            <HeartHandshake className="w-8 h-8 shrink-0" aria-hidden="true" />
            <span>{t('feelingGoodBtn')}</span>
          </button>

          <button
            id="btn-need-help-checkin"
            type="button"
            onClick={handleNotWellClick}
            className="w-full min-h-[58px] px-5 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-800 text-amber-950 font-bold text-[20px] flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <LifeBuoy className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>{t('needHelpBtn')}</span>
          </button>

          {needsHelpNotice && (
            <div
              id="checkin-help-notice"
              role="status"
              className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-800 text-slate-900"
            >
              <p className="text-[20px] font-bold">{t('needHelpNotice')}</p>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 pt-4 border-t-2 border-slate-200">
        <p className="text-[18px] font-bold text-slate-800 mb-2.5">{t('last7Days')}</p>
        <div className="grid grid-cols-7 gap-1.5" aria-label={t('last7Days')}>
          {last7Days.map(({ key, shortDay, isToday }) => {
            const checked = checkInDates.includes(key);
            return (
              <div
                key={key}
                className={`rounded-xl border-2 py-2 flex flex-col items-center justify-center gap-1 ${
                  checked
                    ? 'bg-emerald-50 border-emerald-800 text-emerald-950'
                    : isToday
                      ? 'bg-slate-100 border-slate-900 text-slate-900'
                      : 'bg-slate-50 border-slate-300 text-slate-600'
                }`}
              >
                <span className="text-[16px] font-bold">{shortDay}</span>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    checked ? 'bg-emerald-800 text-white' : 'bg-slate-200 text-transparent'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
