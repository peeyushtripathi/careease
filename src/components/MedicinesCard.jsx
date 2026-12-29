import React, { useState } from 'react';
import {
  Bell,
  BellOff,
  Check,
  Pill,
  Plus,
  Sun,
  Sunset,
  Moon,
  Trash2,
  Volume2,
  CheckCircle2,
} from 'lucide-react';
import { playGentleChime } from '../utils/chime';
import { getPeriodTimeLabel } from '../utils/countries';

const PERIOD_META = {
  morning: { Icon: Sun },
  afternoon: { Icon: Sunset },
  night: { Icon: Moon },
};

const PILL_COLORS = {
  white: { label: 'White', dotClass: 'bg-white border-slate-700' },
  blue: { label: 'Blue', dotClass: 'bg-blue-600 border-blue-900' },
  yellow: { label: 'Yellow', dotClass: 'bg-amber-400 border-amber-700' },
  pink: { label: 'Pink', dotClass: 'bg-pink-400 border-pink-800' },
  green: { label: 'Green', dotClass: 'bg-emerald-500 border-emerald-900' },
};

const PILL_SHAPES = {
  round: 'Round',
  oval: 'Oval',
  capsule: 'Capsule',
};

export default function MedicinesCard({
  medicines,
  takenIds,
  onToggleMedicine,
  onAddMedicine,
  onRemoveMedicine,
  chimeEnabled,
  onToggleChime,
  country,
  requestPinCheck,
  t,
}) {
  const [chimeFeedback, setChimeFeedback] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [manageMode, setManageMode] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPeriod, setNewPeriod] = useState('morning');
  const [newDosage, setNewDosage] = useState('1 tablet');
  const [newColor, setNewColor] = useState('white');
  const [newShape, setNewShape] = useState('round');
  const [newPillsLeft, setNewPillsLeft] = useState(30);

  const takenCount = medicines.filter((m) => takenIds.includes(m.id)).length;
  const progressPct = medicines.length > 0 ? Math.round((takenCount / medicines.length) * 100) : 0;
  const allDone = medicines.length > 0 && takenCount === medicines.length;

  const handleTestChime = () => {
    playGentleChime();
    setChimeFeedback(true);
    setTimeout(() => setChimeFeedback(false), 2000);
  };

  const handleEditToggle = () => {
    if (manageMode) {
      setManageMode(false);
      return;
    }
    if (requestPinCheck) {
      requestPinCheck(() => setManageMode(true));
    } else {
      setManageMode(true);
    }
  };

  const handleOpenAdd = () => {
    if (requestPinCheck) {
      requestPinCheck(() => setShowAddForm(true));
    } else {
      setShowAddForm(true);
    }
  };

  const handleSubmitAdd = (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddMedicine({
      name: trimmed,
      period: newPeriod,
      dosage: newDosage.trim() || '1 tablet',
      pillColor: newColor,
      pillShape: newShape,
      pillsRemaining: Number(newPillsLeft) || 30,
    });
    setNewName('');
    setNewDosage('1 tablet');
    setNewPeriod('morning');
    setNewColor('white');
    setNewShape('round');
    setNewPillsLeft(30);
    setShowAddForm(false);
  };

  return (
    <section
      id="card-medicines"
      aria-labelledby="heading-medicines"
      className="bg-white border-2 border-slate-900 rounded-3xl p-5 sm:p-7 shadow-[0_8px_28px_-8px_rgba(15,23,42,0.12)]"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-blue-900 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Pill className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <h2 id="heading-medicines" className="text-[26px] font-bold text-slate-900 leading-tight">
              {t('todaysMedicines')}
            </h2>
            <p className="text-[20px] font-bold text-blue-900 mt-0.5">
              {t('takenOf', { taken: takenCount, total: medicines.length })}
            </p>
          </div>
        </div>

        <button
          id="btn-manage-medicines"
          type="button"
          onClick={handleEditToggle}
          className="min-h-[56px] px-4 rounded-2xl border-2 border-slate-700 bg-slate-50 hover:bg-slate-100 text-[18px] font-bold text-slate-900 cursor-pointer shrink-0"
        >
          {manageMode ? t('done') : t('edit')}
        </button>
      </div>

      <div
        className="w-full h-3.5 rounded-full bg-slate-200 border border-slate-300 overflow-hidden mb-5"
        role="progressbar"
        aria-valuenow={takenCount}
        aria-valuemin={0}
        aria-valuemax={medicines.length}
        aria-label={t('todaysMedicines')}
      >
        <div
          className="h-full bg-emerald-700 transition-all duration-300 rounded-full"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {allDone && (
        <div
          id="meds-all-done"
          role="status"
          className="mb-4 p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-800 text-emerald-950 flex items-center gap-3"
        >
          <CheckCircle2 className="w-7 h-7 text-emerald-800 shrink-0" aria-hidden="true" />
          <p className="text-[20px] font-bold">{t('allMedsDone')}</p>
        </div>
      )}

      <div className="space-y-3.5" role="group" aria-label={t('todaysMedicines')}>
        {medicines.map((med) => {
          const isTaken = takenIds.includes(med.id);
          const meta = PERIOD_META[med.period] || PERIOD_META.morning;
          const PeriodIcon = meta.Icon;
          const periodLabel = t(med.period);
          const timeLabel = getPeriodTimeLabel(med.period, country.hour12);
          const colorInfo = PILL_COLORS[med.pillColor] || PILL_COLORS.white;
          const shapeLabel = PILL_SHAPES[med.pillShape] || 'Round';
          const remaining = typeof med.pillsRemaining === 'number' ? med.pillsRemaining : null;
          const isLow = remaining !== null && remaining <= 5;

          return (
            <div key={med.id} className="flex items-stretch gap-2">
              <button
                id={`med-${med.id}`}
                type="button"
                role="checkbox"
                aria-checked={isTaken}
                onClick={() => onToggleMedicine(med.id)}
                className={`flex-1 min-h-[78px] text-start rounded-2xl border-2 p-4 flex items-center gap-4 transition-all duration-150 active:scale-[0.99] cursor-pointer ${
                  isTaken
                    ? 'bg-emerald-50/90 border-emerald-800 text-slate-900 shadow-xs'
                    : 'bg-[#F8FAFC] border-slate-700 text-slate-900 hover:bg-blue-50/70 hover:border-blue-900'
                }`}
              >
                <span
                  className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isTaken
                      ? 'bg-emerald-800 border-emerald-900 text-white'
                      : 'bg-white border-slate-900 text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="w-7 h-7 stroke-[3]" />
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-lg bg-slate-900 text-white text-[18px] font-bold">
                      <PeriodIcon className="w-5 h-5" aria-hidden="true" />
                      {periodLabel} &bull; {timeLabel}
                    </span>
                    {isTaken && (
                      <span className="inline-flex items-center px-3 py-0.5 rounded-lg bg-emerald-800 text-white text-[18px] font-bold">
                        {t('takenBadge')}
                      </span>
                    )}
                    {isLow && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-amber-200 border border-amber-800 text-amber-950 text-[16px] font-bold">
                        Low: {remaining} left
                      </span>
                    )}
                  </div>
                  <p className="text-[22px] font-bold text-slate-900 leading-snug">{med.name}</p>
                  <div className="flex flex-wrap items-center gap-2 text-[18px] text-slate-800 mt-0.5">
                    <span>{med.dosage}</span>
                    <span>&bull;</span>
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <span
                        className={`w-4 h-4 rounded-full border-2 inline-block ${colorInfo.dotClass}`}
                        aria-hidden="true"
                      />
                      {colorInfo.label} {shapeLabel}
                    </span>
                  </div>
                </div>
              </button>

              {manageMode && (
                <button
                  id={`remove-med-${med.id}`}
                  type="button"
                  aria-label={`Remove ${med.name}`}
                  onClick={() => onRemoveMedicine(med.id)}
                  className="min-w-[56px] min-h-[78px] px-3 rounded-2xl border-2 border-red-800 bg-red-50 hover:bg-red-100 text-red-900 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Trash2 className="w-6 h-6" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {showAddForm ? (
        <form
          id="form-add-medicine"
          onSubmit={handleSubmitAdd}
          className="mt-4 p-4 rounded-2xl bg-slate-50 border-2 border-slate-900 space-y-3"
        >
          <p className="text-[20px] font-bold text-slate-900">{t('addNewMedicineTitle')}</p>

          <div>
            <label htmlFor="input-med-name" className="block text-[18px] font-bold text-slate-900 mb-1">
              {t('medicineName')}
            </label>
            <input
              id="input-med-name"
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Calcium Pill"
              className="w-full min-h-[56px] px-4 rounded-xl border-2 border-slate-700 bg-white text-[20px] text-slate-900"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {Object.keys(PERIOD_META).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setNewPeriod(key)}
                className={`min-h-[56px] px-2 rounded-xl border-2 font-bold text-[18px] cursor-pointer ${
                  newPeriod === key
                    ? 'bg-slate-900 border-slate-950 text-white'
                    : 'bg-white border-slate-700 text-slate-900'
                }`}
              >
                {t(key)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="input-med-color" className="block text-[17px] font-bold text-slate-900 mb-1">
                Pill Color
              </label>
              <select
                id="input-med-color"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                className="w-full min-h-[52px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px] font-bold text-slate-900"
              >
                {Object.entries(PILL_COLORS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="input-med-shape" className="block text-[17px] font-bold text-slate-900 mb-1">
                Pill Shape
              </label>
              <select
                id="input-med-shape"
                value={newShape}
                onChange={(e) => setNewShape(e.target.value)}
                className="w-full min-h-[52px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px] font-bold text-slate-900"
              >
                {Object.entries(PILL_SHAPES).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="input-med-dosage" className="block text-[17px] font-bold text-slate-900 mb-1">
                {t('dosageNote')}
              </label>
              <input
                id="input-med-dosage"
                type="text"
                value={newDosage}
                onChange={(e) => setNewDosage(e.target.value)}
                className="w-full min-h-[52px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px] text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="input-med-count" className="block text-[17px] font-bold text-slate-900 mb-1">
                Pills Left
              </label>
              <input
                id="input-med-count"
                type="number"
                min="1"
                max="365"
                value={newPillsLeft}
                onChange={(e) => setNewPillsLeft(e.target.value)}
                className="w-full min-h-[52px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px] font-bold text-slate-900"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              id="btn-save-medicine"
              type="submit"
              className="flex-1 min-h-[56px] px-4 rounded-xl bg-blue-900 hover:bg-blue-950 border-2 border-blue-950 text-white font-bold text-[20px] cursor-pointer"
            >
              {t('saveMedicine')}
            </button>
            <button
              id="btn-cancel-add-medicine"
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[56px] px-4 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-900 text-slate-900 font-bold text-[20px] cursor-pointer"
            >
              {t('cancel')}
            </button>
          </div>
        </form>
      ) : (
        <button
          id="btn-open-add-medicine"
          type="button"
          onClick={handleOpenAdd}
          className="mt-4 w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-[20px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-6 h-6" aria-hidden="true" />
          <span>{t('addMedicine')}</span>
        </button>
      )}

      <div className="mt-5 pt-4 border-t-2 border-slate-200 flex flex-col sm:flex-row gap-3">
        <button
          id="btn-toggle-chime"
          type="button"
          onClick={onToggleChime}
          aria-pressed={chimeEnabled}
          className={`flex-1 min-h-[60px] px-4 py-3 rounded-2xl border-2 font-bold text-[20px] flex items-center justify-center gap-3 transition-all duration-150 active:scale-[0.99] cursor-pointer ${
            chimeEnabled
              ? 'bg-blue-900 border-blue-950 text-white hover:bg-blue-950 shadow-xs'
              : 'bg-slate-100 border-slate-900 text-slate-900 hover:bg-slate-200'
          }`}
        >
          {chimeEnabled ? (
            <Bell className="w-6 h-6 shrink-0" aria-hidden="true" />
          ) : (
            <BellOff className="w-6 h-6 shrink-0" aria-hidden="true" />
          )}
          <span>{chimeEnabled ? t('chimeOn') : t('chimeOff')}</span>
        </button>

        <button
          id="btn-test-chime"
          type="button"
          onClick={handleTestChime}
          className="min-h-[60px] px-5 py-3 rounded-2xl border-2 border-slate-900 bg-white text-slate-900 font-bold text-[20px] flex items-center justify-center gap-2.5 hover:bg-slate-100 transition-all duration-150 active:scale-[0.99] cursor-pointer"
        >
          <Volume2 className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>{chimeFeedback ? t('playing') : t('testChime')}</span>
        </button>
      </div>
    </section>
  );
}
