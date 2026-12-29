import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Contrast,
  HeartHandshake,
  MessageSquareHeart,
  Mic,
  Phone,
  Pill,
  QrCode,
  Type,
  UserCog,
  Volume2,
} from 'lucide-react';
import MedicinesCard from './components/MedicinesCard';
import CallFamilyCard from './components/CallFamilyCard';
import EmergencySosCard from './components/EmergencySosCard';
import DailyCheckInCard from './components/DailyCheckInCard';
import ReportsCard from './components/ReportsCard';
import VitalsCard from './components/VitalsCard';
import PinPromptModal from './components/PinPromptModal';
import ProfileSetupScreen from './components/ProfileSetupScreen';
import CaretakerDashboard from './components/CaretakerDashboard';
import ElderQrModal from './components/ElderQrModal';
import { getTodayKey, playGentleChime } from './utils/chime';
import {
  DEFAULT_MEDICAL_ID,
  DEFAULT_MEDICINES,
  getCountryByCode,
} from './utils/countries';
import {
  addCaregiverAlert,
  broadcastCareSync,
  checkVitalsThresholdAlert,
  createElderRecord,
  generateCaretakerId,
  generateElderId,
  loadCaretakersDb,
  loadEldersDb,
  saveCaretakersDb,
  saveEldersDb,
} from './utils/careStore';
import { getLanguageMeta } from './i18n/languages';
import { createTranslator } from './i18n/translations';

export default function App() {
  const todayKey = getTodayKey();

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('careease_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [editingProfile, setEditingProfile] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [listeningVoice, setListeningVoice] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const [pendingPinAction, setPendingPinAction] = useState(null);

  const [textBoost, setTextBoost] = useState(() => {
    try {
      return localStorage.getItem('careease_text_boost') === 'true';
    } catch {
      return false;
    }
  });

  const [highContrast, setHighContrast] = useState(() => {
    try {
      return localStorage.getItem('careease_high_contrast') === 'true';
    } catch {
      return false;
    }
  });

  const [chimeEnabled, setChimeEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('careease_chime_enabled');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [eldersDb, setEldersDb] = useState(() => loadEldersDb());

  const langMeta = getLanguageMeta(profile?.languageCode || 'en');
  const country = getCountryByCode(profile?.countryCode || 'IN');
  const t = createTranslator(langMeta.code);

  useEffect(() => {
    document.documentElement.dir = langMeta.dir;
    document.documentElement.lang = langMeta.code;
  }, [langMeta.code, langMeta.dir]);

  useEffect(() => {
    document.documentElement.classList.toggle('text-boost', textBoost);
    try {
      localStorage.setItem('careease_text_boost', String(textBoost));
    } catch {
      // Ignore
    }
  }, [textBoost]);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
    try {
      localStorage.setItem('careease_high_contrast', String(highContrast));
    } catch {
      // Ignore
    }
  }, [highContrast]);

  useEffect(() => {
    const refresh = () => setEldersDb(loadEldersDb());
    window.addEventListener('storage', refresh);
    let ch = null;
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel('careease_sync');
      ch.onmessage = refresh;
    }
    return () => {
      window.removeEventListener('storage', refresh);
      if (ch) ch.close();
    };
  }, []);

  useEffect(() => {
    try {
      if (profile) {
        localStorage.setItem('careease_profile', JSON.stringify(profile));
      } else {
        localStorage.removeItem('careease_profile');
      }
    } catch {
      // Ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem('careease_chime_enabled', JSON.stringify(chimeEnabled));
    } catch {
      // Ignore
    }
  }, [chimeEnabled]);

  const handleSaveProfile = (formData) => {
    if (formData.mode === 'caretaker') {
      const caretakerId = profile?.caretakerId || generateCaretakerId();
      const caretakersDb = loadCaretakersDb();
      if (!caretakersDb[caretakerId]) {
        caretakersDb[caretakerId] = {
          caretakerId,
          name: formData.name,
          monitoredElderIds: [],
        };
      } else {
        caretakersDb[caretakerId].name = formData.name;
      }
      saveCaretakersDb(caretakersDb);

      setProfile({
        ...formData,
        caretakerId,
        elderId: profile?.elderId,
      });
    } else {
      const elderId = profile?.elderId || generateElderId();
      const db = loadEldersDb();
      const existing = db[elderId];
      const updatedElder = existing
        ? {
            ...existing,
            name: formData.name,
            countryCode: formData.countryCode,
            languageCode: formData.languageCode,
            medicalId: {
              ...existing.medicalId,
              fullName: formData.name,
            },
          }
        : createElderRecord({
            elderId,
            name: formData.name,
            countryCode: formData.countryCode,
            languageCode: formData.languageCode,
          });

      db[elderId] = updatedElder;
      saveEldersDb(db);
      broadcastCareSync();
      setEldersDb(db);

      setProfile({
        ...formData,
        elderId,
        caretakerId: profile?.caretakerId,
      });
    }

    setEditingProfile(false);
  };

  const handleSignOut = () => {
    setProfile(null);
    setEditingProfile(false);
  };

  if (!profile || editingProfile) {
    return (
      <ProfileSetupScreen
        initialProfile={profile}
        isEditingExisting={Boolean(profile && editingProfile)}
        onSaveProfile={handleSaveProfile}
        onCancel={() => setEditingProfile(false)}
        onSignOut={handleSignOut}
      />
    );
  }

  if (profile.mode === 'caretaker') {
    return (
      <CaretakerDashboard
        profile={profile}
        caretakerId={profile.caretakerId || 'CARE-1001'}
        onOpenProfile={() => setEditingProfile(true)}
        langMeta={langMeta}
        textBoost={textBoost}
        onToggleTextBoost={() => setTextBoost((v) => !v)}
        highContrast={highContrast}
        onToggleHighContrast={() => setHighContrast((v) => !v)}
      />
    );
  }

  // Elder Mode
  const elderId = profile.elderId || 'ELDER-1001';
  const currentElder =
    eldersDb[elderId] ||
    createElderRecord({
      elderId,
      name: profile.name,
      countryCode: profile.countryCode,
      languageCode: profile.languageCode,
    });

  const updateCurrentElder = (updater) => {
    const latest = loadEldersDb();
    const base =
      latest[elderId] ||
      eldersDb[elderId] ||
      createElderRecord({
        elderId,
        name: profile.name,
        countryCode: profile.countryCode,
        languageCode: profile.languageCode,
      });
    const updated = updater(base);
    const nextDb = { ...latest, [elderId]: updated };
    saveEldersDb(nextDb);
    broadcastCareSync();
    setEldersDb(nextDb);
  };

  const medicines = currentElder.medicines || DEFAULT_MEDICINES;
  const takenIds = currentElder.takenByDate?.[todayKey] || [];
  const checkInDates = currentElder.checkInDates || [];
  const activeContacts = currentElder.contacts || country.contacts;
  const medicalId = currentElder.medicalId || DEFAULT_MEDICAL_ID;
  const reports = currentElder.reports || [];
  const vitals = currentElder.vitals || [];
  const nextDoctorVisit = currentElder.nextDoctorVisit || null;
  const familyNote = currentElder.familyNote || null;
  const caregiverPin = currentElder.caregiverPin || { enabled: false, pin: '1234' };
  const takenCount = medicines.filter((m) => takenIds.includes(m.id)).length;

  const requestPinCheck = (callback) => {
    if (caregiverPin.enabled) {
      setPendingPinAction(() => callback);
    } else {
      callback();
    }
  };

  const hour = new Date().getHours();
  const greetingKey = hour < 12 ? 'goodMorning' : hour < 17 ? 'goodAfternoon' : 'goodEvening';

  let formattedDate = '';
  try {
    formattedDate = new Date().toLocaleDateString(langMeta.locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    formattedDate = new Date().toDateString();
  }

  const handleToggleMedicine = (id) => {
    const alreadyTaken = takenIds.includes(id);
    if (!alreadyTaken && chimeEnabled) {
      playGentleChime();
    }
    const nextTaken = alreadyTaken
      ? takenIds.filter((item) => item !== id)
      : [...takenIds, id];

    updateCurrentElder((elder) => {
      const nextMeds = (elder.medicines || DEFAULT_MEDICINES).map((m) => {
        if (m.id !== id || typeof m.pillsRemaining !== 'number') return m;
        const doseQty = Number(m.tabletsPerDose) || 1;
        const nextCount = alreadyTaken
          ? m.pillsRemaining + doseQty
          : Math.max(0, m.pillsRemaining - doseQty);
        if (!alreadyTaken && nextCount <= 5) {
          addCaregiverAlert({
            elderId,
            elderName: elder.name,
            type: 'low_refill',
            title: `Low Refill — ${elder.name}`,
            message: `${m.name} only has ${nextCount} pills remaining.`,
            dedupeKey: `refill-${elderId}-${todayKey}-${m.id}`,
          });
        }
        return { ...m, pillsRemaining: nextCount };
      });

      return {
        ...elder,
        medicines: nextMeds,
        takenByDate: {
          ...(elder.takenByDate || {}),
          [todayKey]: nextTaken,
        },
      };
    });
  };

  const handleMarkPeriodTaken = (period) => {
    const periodMeds = medicines.filter((m) => m.period === period && !takenIds.includes(m.id));
    if (periodMeds.length === 0) return;

    if (chimeEnabled) {
      playGentleChime();
    }

    const idsToAdd = periodMeds.map((m) => m.id);
    const nextTaken = [...takenIds, ...idsToAdd];

    updateCurrentElder((elder) => {
      const nextMeds = (elder.medicines || DEFAULT_MEDICINES).map((m) => {
        if (!idsToAdd.includes(m.id) || typeof m.pillsRemaining !== 'number') return m;
        const doseQty = Number(m.tabletsPerDose) || 1;
        const nextCount = Math.max(0, m.pillsRemaining - doseQty);
        if (nextCount <= 5) {
          addCaregiverAlert({
            elderId,
            elderName: elder.name,
            type: 'low_refill',
            title: `Low Refill — ${elder.name}`,
            message: `${m.name} only has ${nextCount} pills remaining.`,
            dedupeKey: `refill-${elderId}-${todayKey}-${m.id}`,
          });
        }
        return { ...m, pillsRemaining: nextCount };
      });

      return {
        ...elder,
        medicines: nextMeds,
        takenByDate: {
          ...(elder.takenByDate || {}),
          [todayKey]: nextTaken,
        },
      };
    });
  };

  const handleAddMedicine = ({
    name,
    periods,
    period,
    dosage,
    tabletsPerDose,
    pillColor,
    pillShape,
    pillsRemaining,
  }) => {
    const targetPeriods =
      Array.isArray(periods) && periods.length > 0 ? periods : [period || 'morning'];
    const baseTime = Date.now();
    const newMeds = targetPeriods.map((p, idx) => ({
      id: `custom-${baseTime}-${idx}-${p}`,
      name,
      period: p,
      dosage,
      tabletsPerDose: Number(tabletsPerDose) || 1,
      pillColor: pillColor || 'white',
      pillShape: pillShape || 'round',
      pillsRemaining: typeof pillsRemaining === 'number' ? pillsRemaining : 30,
    }));
    updateCurrentElder((elder) => ({
      ...elder,
      medicines: [...(elder.medicines || DEFAULT_MEDICINES), ...newMeds],
    }));
  };

  const handleRemoveMedicine = (id) => {
    updateCurrentElder((elder) => ({
      ...elder,
      medicines: (elder.medicines || []).filter((m) => m.id !== id),
      takenByDate: {
        ...(elder.takenByDate || {}),
        [todayKey]: (elder.takenByDate?.[todayKey] || []).filter((item) => item !== id),
      },
    }));
  };

  const handleSaveContacts = (updatedContacts) => {
    updateCurrentElder((elder) => ({
      ...elder,
      contacts: updatedContacts,
    }));
  };

  const handleSaveMedicalId = (updatedId) => {
    updateCurrentElder((elder) => ({
      ...elder,
      medicalId: updatedId,
    }));
  };

  const handleAddReport = (newReport) => {
    updateCurrentElder((elder) => ({
      ...elder,
      reports: [newReport, ...(elder.reports || [])],
    }));
  };

  const handleRemoveReport = (reportId) => {
    updateCurrentElder((elder) => ({
      ...elder,
      reports: (elder.reports || []).filter((r) => r.id !== reportId),
    }));
  };

  const handleAddVital = (newVital) => {
    checkVitalsThresholdAlert(currentElder, newVital);
    updateCurrentElder((elder) => ({
      ...elder,
      vitals: [newVital, ...(elder.vitals || [])].slice(0, 20),
    }));
  };

  const handleToggleChime = () => {
    setChimeEnabled((prev) => {
      const next = !prev;
      if (next) playGentleChime();
      return next;
    });
  };

  const handleCheckIn = () => {
    if (!checkInDates.includes(todayKey)) {
      updateCurrentElder((elder) => ({
        ...elder,
        checkInDates: [...(elder.checkInDates || []), todayKey],
      }));
    }
    if (chimeEnabled) {
      playGentleChime();
    }
  };

  const handleReportNotWell = () => {
    addCaregiverAlert({
      elderId,
      elderName: currentElder.name,
      type: 'not_feeling_well',
      title: `Not Feeling Well — ${currentElder.name}`,
      message: `${currentElder.name} tapped "Not feeling well / Need help" and may need a call.`,
      dedupeKey: `not-well-${elderId}-${todayKey}-${Math.floor(Date.now() / 60000)}`,
    });
    if (chimeEnabled) {
      playGentleChime();
    }
  };

  const handleTriggerSosAlert = (coords) => {
    addCaregiverAlert({
      elderId,
      elderName: currentElder.name,
      type: 'sos_triggered',
      title: `EMERGENCY SOS — ${currentElder.name}`,
      message: `${currentElder.name} triggered Emergency SOS (${country.emergencyNumber})${
        coords ? ` at GPS ${coords}` : ''
      }.`,
      locationText: coords,
      dedupeKey: `sos-${elderId}-${Math.floor(Date.now() / 15000)}`,
    });
  };

  const handleReadAloud = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const message = `${t(greetingKey)}, ${profile.name}. ${formattedDate}. ${t('takenOf', {
      taken: takenCount,
      total: medicines.length,
    })}.`;

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = langMeta.speechLang;
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleVoiceCommand = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceFeedback('Voice recognition is not supported in this browser.');
      setTimeout(() => setVoiceFeedback(''), 3500);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = langMeta.speechLang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    setListeningVoice(true);
    setVoiceFeedback('Listening... Say "morning", "feeling good", "call", or "SOS"');

    rec.onresult = (event) => {
      const spoken = String(event.results?.[0]?.[0]?.transcript || '').toLowerCase();
      setListeningVoice(false);
      if (spoken.includes('morning')) {
        handleMarkPeriodTaken('morning');
        setVoiceFeedback(`Heard "${spoken}" — Marked morning medicines taken!`);
      } else if (spoken.includes('good') || spoken.includes('fine')) {
        handleCheckIn();
        setVoiceFeedback(`Heard "${spoken}" — Checked in for today!`);
      } else if (spoken.includes('sos') || spoken.includes('help') || spoken.includes('emergency')) {
        document.getElementById('btn-emergency-sos')?.click();
        setVoiceFeedback(`Heard "${spoken}" — Opening Emergency SOS.`);
      } else if (spoken.includes('call')) {
        document.getElementById('card-call-family')?.scrollIntoView({ behavior: 'smooth' });
        setVoiceFeedback(`Heard "${spoken}" — Scrolled to Family Calls.`);
      } else {
        setVoiceFeedback(`Heard: "${spoken}"`);
      }
      setTimeout(() => setVoiceFeedback(''), 4000);
    };

    rec.onerror = () => {
      setListeningVoice(false);
      setVoiceFeedback('Could not hear clearly. Please try again.');
      setTimeout(() => setVoiceFeedback(''), 3000);
    };

    rec.start();
  };

  const scrollToCard = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div dir={langMeta.dir} className="min-h-dvh bg-[#F7F5F0] text-slate-900 pb-28">
      <div className="max-w-lg mx-auto px-4 py-6 sm:py-8">
        <header className="mb-6 pb-5 border-b-2 border-slate-300">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
            <div>
              <p className="text-[20px] font-bold text-blue-900">
                {t(greetingKey)}, {profile.name}
              </p>
              <h1 className="text-[36px] font-bold tracking-tight text-slate-900 leading-tight">
                {t('appName')}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                id="btn-elder-qr"
                type="button"
                onClick={() => setShowQrModal(true)}
                className="min-h-[56px] px-4 py-2.5 rounded-2xl border-2 border-blue-950 bg-blue-900 hover:bg-blue-950 text-white font-bold text-[18px] flex items-center gap-2 cursor-pointer"
              >
                <QrCode className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Share QR</span>
              </button>

              <button
                id="btn-open-profile"
                type="button"
                onClick={() => requestPinCheck(() => setEditingProfile(true))}
                className="min-h-[56px] px-4 py-2.5 rounded-2xl border-2 border-slate-800 bg-white hover:bg-slate-100 text-slate-900 font-bold text-[18px] flex items-center gap-2 cursor-pointer"
              >
                <UserCog className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>
                  {country.flag} {t('profileBtn')}
                </span>
              </button>
            </div>
          </div>

          <p className="text-[20px] font-bold text-slate-800 mt-1 mb-3">{formattedDate}</p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-read-aloud"
              type="button"
              onClick={handleReadAloud}
              aria-pressed={speaking}
              className={`min-h-[50px] px-3.5 rounded-xl border-2 font-bold text-[17px] flex items-center gap-1.5 cursor-pointer ${
                speaking
                  ? 'bg-blue-900 border-blue-950 text-white'
                  : 'bg-white border-slate-800 text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{speaking ? t('stopBtn') : t('listenBtn')}</span>
            </button>

            <button
              id="btn-voice-command"
              type="button"
              onClick={handleVoiceCommand}
              aria-pressed={listeningVoice}
              className={`min-h-[50px] px-3.5 rounded-xl border-2 font-bold text-[17px] flex items-center gap-1.5 cursor-pointer ${
                listeningVoice
                  ? 'bg-emerald-800 border-emerald-950 text-white'
                  : 'bg-white border-slate-800 text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Mic className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t('speakBtn')}</span>
            </button>

            <button
              id="btn-text-boost"
              type="button"
              onClick={() => setTextBoost((v) => !v)}
              aria-pressed={textBoost}
              className={`min-h-[50px] px-3.5 rounded-xl border-2 font-bold text-[17px] flex items-center gap-1.5 cursor-pointer ${
                textBoost
                  ? 'bg-slate-900 border-slate-950 text-white'
                  : 'bg-white border-slate-800 text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Type className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{textBoost ? 'A+ ON' : 'A+'}</span>
            </button>

            <button
              id="btn-high-contrast"
              type="button"
              onClick={() => setHighContrast((v) => !v)}
              aria-pressed={highContrast}
              className={`min-h-[50px] px-3.5 rounded-xl border-2 font-bold text-[17px] flex items-center gap-1.5 cursor-pointer ${
                highContrast
                  ? 'bg-amber-400 border-amber-500 text-black'
                  : 'bg-white border-slate-800 text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Contrast className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Contrast</span>
            </button>
          </div>

          {voiceFeedback && (
            <p
              id="voice-feedback-banner"
              role="status"
              className="mt-3 p-3 rounded-xl bg-blue-50 border-2 border-blue-900 text-[18px] font-bold text-slate-900"
            >
              {voiceFeedback}
            </p>
          )}
        </header>

        <main className="space-y-6" aria-label={t('appName')}>
          {familyNote && familyNote.text && (
            <section
              id="family-note-banner"
              className="bg-amber-50 border-2 border-amber-800 rounded-3xl p-5 shadow-sm flex items-start gap-3.5"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-800 text-white flex items-center justify-center shrink-0">
                <MessageSquareHeart className="w-7 h-7" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[18px] font-bold text-amber-950">
                  {t('familyNoteTitle')} &bull; {familyNote.author}
                </p>
                <p className="text-[21px] font-bold text-slate-900 mt-0.5">{familyNote.text}</p>
              </div>
            </section>
          )}

          <MedicinesCard
            medicines={medicines}
            takenIds={takenIds}
            onToggleMedicine={handleToggleMedicine}
            onMarkPeriodTaken={handleMarkPeriodTaken}
            onAddMedicine={handleAddMedicine}
            onRemoveMedicine={handleRemoveMedicine}
            chimeEnabled={chimeEnabled}
            onToggleChime={handleToggleChime}
            country={country}
            requestPinCheck={requestPinCheck}
            t={t}
          />

          <CallFamilyCard
            contacts={activeContacts}
            onSaveContacts={handleSaveContacts}
            nextDoctorVisit={nextDoctorVisit}
            requestPinCheck={requestPinCheck}
            t={t}
          />

          <EmergencySosCard
            country={country}
            medicalId={medicalId}
            onSaveMedicalId={handleSaveMedicalId}
            onTriggerSosAlert={handleTriggerSosAlert}
            t={t}
          />

          <DailyCheckInCard
            checkInDates={checkInDates}
            onCheckIn={handleCheckIn}
            onReportNotWell={handleReportNotWell}
            locale={langMeta.locale}
            takenCount={takenCount}
            totalMeds={medicines.length}
            t={t}
          />

          <VitalsCard vitals={vitals} onAddVital={handleAddVital} t={t} />

          <ReportsCard
            reports={reports}
            onAddReport={handleAddReport}
            onRemoveReport={handleRemoveReport}
            t={t}
          />
        </main>
      </div>

      {/* Sticky Bottom Quick-Nav */}
      <nav
        id="elder-bottom-nav"
        aria-label="Quick Navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-slate-900 shadow-[0_-4px_20px_rgba(15,23,42,0.12)]"
      >
        <div className="max-w-lg mx-auto px-2 py-2 grid grid-cols-5 gap-1.5">
          <button
            type="button"
            onClick={() => scrollToCard('card-medicines')}
            className="min-h-[58px] rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-300 text-slate-900 font-bold text-[14px] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <Pill className="w-6 h-6 text-blue-900" aria-hidden="true" />
            <span>{t('navMeds')}</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToCard('card-call-family')}
            className="min-h-[58px] rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-300 text-slate-900 font-bold text-[14px] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <Phone className="w-6 h-6 text-indigo-900" aria-hidden="true" />
            <span>{t('navCall')}</span>
          </button>

          <button
            id="nav-btn-sos"
            type="button"
            onClick={() => document.getElementById('btn-emergency-sos')?.click()}
            className="min-h-[58px] rounded-xl bg-red-700 hover:bg-red-800 border-2 border-red-950 text-white font-bold text-[15px] flex flex-col items-center justify-center gap-0.5 cursor-pointer shadow-sm"
          >
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            <span>{t('navSos')}</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToCard('card-daily-checkin')}
            className="min-h-[58px] rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-300 text-slate-900 font-bold text-[14px] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <HeartHandshake className="w-6 h-6 text-emerald-800" aria-hidden="true" />
            <span>{t('navCheckin')}</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToCard('card-vitals')}
            className="min-h-[58px] rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-300 text-slate-900 font-bold text-[14px] flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <Activity className="w-6 h-6 text-sky-900" aria-hidden="true" />
            <span>{t('navVitals')}</span>
          </button>
        </div>
      </nav>

      {showQrModal && (
        <ElderQrModal elder={currentElder} onClose={() => setShowQrModal(false)} />
      )}

      {pendingPinAction && (
        <PinPromptModal
          expectedPin={caregiverPin.pin || '1234'}
          onSuccess={() => {
            const action = pendingPinAction;
            setPendingPinAction(null);
            action();
          }}
          onCancel={() => setPendingPinAction(null)}
        />
      )}
    </div>
  );
}
