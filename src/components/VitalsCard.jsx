import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { getTodayKey } from '../utils/chime';

export default function VitalsCard({ vitals, onAddVital, t }) {
  const [bpSystolic, setBpSystolic] = useState(120);
  const [bpDiastolic, setBpDiastolic] = useState(80);
  const [bloodSugar, setBloodSugar] = useState(105);
  const [savedBanner, setSavedBanner] = useState(false);
  const [thresholdWarning, setThresholdWarning] = useState(false);

  const latest = vitals && vitals.length > 0 ? vitals[0] : null;

  const handleSave = (e) => {
    e.preventDefault();
    const sys = Number(bpSystolic) || 120;
    const dia = Number(bpDiastolic) || 80;
    const sugar = Number(bloodSugar) || 105;
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const isAbnormal = sys >= 160 || dia >= 100 || sugar < 70 || sugar > 250;
    onAddVital({
      id: `vit-${Date.now()}`,
      date: getTodayKey(),
      time,
      bpSystolic: sys,
      bpDiastolic: dia,
      bloodSugar: sugar,
    });
    setSavedBanner(true);
    setThresholdWarning(isAbnormal);
    setTimeout(() => setSavedBanner(false), 3500);
  };

  return (
    <section
      id="card-vitals"
      aria-labelledby="heading-vitals"
      className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-7 shadow-[0_8px_28px_-8px_rgba(15,23,42,0.12)]"
    >
      <div className="flex items-center gap-3.5 mb-5">
        <div className="w-14 h-14 rounded-2xl bg-sky-900 text-white flex items-center justify-center shrink-0 shadow-sm">
          <Activity className="w-7 h-7" aria-hidden="true" />
        </div>
        <div>
          <h2 id="heading-vitals" className="text-[26px] font-bold text-slate-900 leading-tight">
            {t ? t('vitalsTitle') : 'Vitals Log'}
          </h2>
          <p className="text-[20px] text-slate-800">
            {t ? t('vitalsSubtitle') : 'Record Blood Pressure & Sugar'}
          </p>
        </div>
      </div>

      {latest && (
        <div className="mb-4 p-4 rounded-2xl bg-sky-50 border-2 border-sky-900 text-slate-900">
          <p className="text-[18px] font-bold text-sky-950">
            Latest ({latest.date} &bull; {latest.time})
          </p>
          <p className="text-[21px] font-bold mt-0.5">
            BP: {latest.bpSystolic}/{latest.bpDiastolic} mmHg &bull; Sugar: {latest.bloodSugar} mg/dL
          </p>
        </div>
      )}

      {savedBanner && (
        <div
          id="vitals-saved-banner"
          role="status"
          className={`mb-4 p-3.5 rounded-2xl border-2 flex items-center gap-2.5 font-bold text-[19px] ${
            thresholdWarning
              ? 'bg-red-50 border-red-800 text-red-950'
              : 'bg-emerald-50 border-emerald-800 text-emerald-950'
          }`}
        >
          {thresholdWarning ? (
            <AlertTriangle className="w-6 h-6 text-red-700 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-6 h-6 text-emerald-800 shrink-0" aria-hidden="true" />
          )}
          <span>
            {thresholdWarning
              ? 'Reading is outside normal range — Caretakers alerted!'
              : 'Vitals saved and shared with your Caretakers!'}
          </span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="input-bp-sys" className="block text-[18px] font-bold text-slate-900 mb-1">
              {t ? t('bpTop') : 'BP Top (Systolic)'}
            </label>
            <input
              id="input-bp-sys"
              type="number"
              min="60"
              max="250"
              value={bpSystolic}
              onChange={(e) => setBpSystolic(e.target.value)}
              className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-slate-50 text-[22px] font-bold text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="input-bp-dia" className="block text-[18px] font-bold text-slate-900 mb-1">
              {t ? t('bpBottom') : 'BP Bottom (Diastolic)'}
            </label>
            <input
              id="input-bp-dia"
              type="number"
              min="40"
              max="160"
              value={bpDiastolic}
              onChange={(e) => setBpDiastolic(e.target.value)}
              className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-slate-50 text-[22px] font-bold text-slate-900"
            />
          </div>
        </div>

        <div>
          <label htmlFor="input-blood-sugar" className="block text-[18px] font-bold text-slate-900 mb-1">
            {t ? t('bloodSugar') : 'Blood Sugar (mg/dL)'}
          </label>
          <input
            id="input-blood-sugar"
            type="number"
            min="30"
            max="600"
            value={bloodSugar}
            onChange={(e) => setBloodSugar(e.target.value)}
            className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-slate-50 text-[22px] font-bold text-slate-900"
          />
        </div>

        <button
          id="btn-save-vitals"
          type="submit"
          className="w-full min-h-[60px] px-5 py-3 rounded-2xl bg-sky-900 hover:bg-sky-950 border-2 border-sky-950 text-white font-bold text-[20px] cursor-pointer"
        >
          {t ? t('saveVitals') : 'Save Vitals Reading'}
        </button>
      </form>
    </section>
  );
}
