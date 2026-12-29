import React, { useState } from 'react';
import { Globe, HeartHandshake, LogOut, ShieldAlert, Stethoscope, UserRound } from 'lucide-react';
import { COUNTRIES, getCountryByCode } from '../utils/countries';
import { getLanguageMeta, LANGUAGES } from '../i18n/languages';
import { createTranslator } from '../i18n/translations';

const COUNTRY_GROUPS = ['South Asia', 'Arabic Countries', 'Europe', 'North America'];

export default function ProfileSetupScreen({
  initialProfile,
  isEditingExisting,
  onSaveProfile,
  onCancel,
  onSignOut,
}) {
  const [mode, setMode] = useState(initialProfile?.mode || 'elder');
  const [name, setName] = useState(initialProfile?.name || '');
  const [countryCode, setCountryCode] = useState(initialProfile?.countryCode || 'IN');
  const [languageCode, setLanguageCode] = useState(initialProfile?.languageCode || 'en');

  const langMeta = getLanguageMeta(languageCode);
  const t = createTranslator(languageCode);
  const selectedCountry = getCountryByCode(countryCode);

  const handleCountryChange = (newCode) => {
    setCountryCode(newCode);
    if (!isEditingExisting) {
      const c = getCountryByCode(newCode);
      if (c.defaultLang) {
        setLanguageCode(c.defaultLang);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile({
      mode,
      name: name.trim() || (mode === 'caretaker' ? 'Caregiver' : 'Friend'),
      countryCode,
      languageCode,
    });
  };

  return (
    <div
      dir={langMeta.dir}
      className="min-h-dvh bg-[#F7F5F0] text-slate-900 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg bg-white border-2 border-slate-900 rounded-3xl p-6 sm:p-8 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.16)]">
        <div className="flex items-center gap-3.5 mb-3">
          <div className="w-14 h-14 rounded-2xl bg-blue-900 text-white flex items-center justify-center shrink-0">
            <HeartHandshake className="w-8 h-8" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-[30px] font-bold text-slate-900 leading-tight">
              {t('welcomeTitle')}
            </h1>
          </div>
        </div>

        <p className="text-[20px] text-slate-800 mb-5">{t('welcomeSubtitle')}</p>

        <form id="form-profile-setup" onSubmit={handleSubmit} className="space-y-5">
          <div>
            <p className="text-[20px] font-bold text-slate-900 mb-2">Choose Mode</p>
            <div role="group" aria-label="Select App Mode" className="grid grid-cols-2 gap-3">
              <button
                id="btn-mode-elder"
                type="button"
                aria-pressed={mode === 'elder'}
                onClick={() => setMode('elder')}
                className={`min-h-[72px] p-3.5 rounded-2xl border-2 font-bold text-[19px] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  mode === 'elder'
                    ? 'bg-blue-900 border-blue-950 text-white shadow-sm'
                    : 'bg-slate-50 border-slate-700 text-slate-900 hover:bg-slate-100'
                }`}
              >
                <UserRound className="w-7 h-7" aria-hidden="true" />
                <span>Elder Person</span>
              </button>

              <button
                id="btn-mode-caretaker"
                type="button"
                aria-pressed={mode === 'caretaker'}
                onClick={() => setMode('caretaker')}
                className={`min-h-[72px] p-3.5 rounded-2xl border-2 font-bold text-[19px] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  mode === 'caretaker'
                    ? 'bg-emerald-800 border-emerald-950 text-white shadow-sm'
                    : 'bg-slate-50 border-slate-700 text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Stethoscope className="w-7 h-7" aria-hidden="true" />
                <span>Care Taker</span>
              </button>
            </div>
            <p className="text-[17px] text-slate-700 mt-2">
              {mode === 'elder'
                ? 'Simple daily home: medicines, one-tap calls, SOS, check-in & medical reports.'
                : 'Monitor one or more elders by scanning their QR code (read-only view).'}
            </p>
          </div>

          <div>
            <label
              htmlFor="profile-language"
              className="flex items-center gap-2 text-[20px] font-bold text-slate-900 mb-1.5"
            >
              <Globe className="w-6 h-6 text-blue-900" aria-hidden="true" />
              <span>{t('yourLanguage')}</span>
            </label>
            <select
              id="profile-language"
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              className="w-full min-h-[60px] px-4 rounded-2xl border-2 border-slate-800 bg-white text-[20px] font-bold text-slate-900 cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.englishName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="profile-name"
              className="flex items-center gap-2 text-[20px] font-bold text-slate-900 mb-1.5"
            >
              <UserRound className="w-6 h-6 text-blue-900" aria-hidden="true" />
              <span>{t('yourName')}</span>
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                mode === 'caretaker' ? 'e.g. Aarav or Dr. Miller' : t('namePlaceholder')
              }
              className="w-full min-h-[60px] px-4 rounded-2xl border-2 border-slate-800 bg-white text-[20px] text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="profile-country"
              className="flex items-center gap-2 text-[20px] font-bold text-slate-900 mb-1.5"
            >
              <ShieldAlert className="w-6 h-6 text-red-700" aria-hidden="true" />
              <span>{t('yourCountry')}</span>
            </label>
            <select
              id="profile-country"
              value={countryCode}
              onChange={(e) => handleCountryChange(e.target.value)}
              className="w-full min-h-[60px] px-4 rounded-2xl border-2 border-slate-800 bg-white text-[20px] font-bold text-slate-900 cursor-pointer"
            >
              {COUNTRY_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {COUNTRIES.filter((c) => c.group === group).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name} ({c.emergencyNumber})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            {mode === 'elder' && (
              <div
                id="profile-emergency-preview"
                className="mt-2.5 px-4 py-2.5 rounded-xl bg-red-50 border-2 border-red-800 text-red-950 text-[18px] font-bold"
              >
                {selectedCountry.flag} {selectedCountry.name} &bull; SOS: {selectedCountry.emergencyNumber}
                {selectedCountry.secondaryNumber
                  ? ` (${selectedCountry.secondaryLabel}: ${selectedCountry.secondaryNumber})`
                  : ''}
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2">
            <button
              id="btn-save-profile"
              type="submit"
              className={`w-full min-h-[68px] px-6 py-4 rounded-2xl border-2 text-white font-bold text-[22px] cursor-pointer shadow-sm ${
                mode === 'caretaker'
                  ? 'bg-emerald-800 hover:bg-emerald-900 border-emerald-950'
                  : 'bg-blue-900 hover:bg-blue-950 border-blue-950'
              }`}
            >
              {isEditingExisting ? t('saveProfileBtn') : t('continueBtn')}
            </button>

            {isEditingExisting && (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  id="btn-cancel-profile"
                  type="button"
                  onClick={onCancel}
                  className="flex-1 min-h-[56px] px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-800 text-slate-900 font-bold text-[20px] cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  id="btn-sign-out"
                  type="button"
                  onClick={onSignOut}
                  className="flex-1 min-h-[56px] px-4 rounded-2xl bg-red-50 hover:bg-red-100 border-2 border-red-800 text-red-950 font-bold text-[20px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-5 h-5" aria-hidden="true" />
                  <span>{t('signOutBtn')}</span>
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
