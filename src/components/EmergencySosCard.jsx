import React, { useEffect, useState } from 'react';
import { AlertTriangle, HeartPulse, MapPin, MessageSquareWarning, PhoneCall, X } from 'lucide-react';

export default function EmergencySosCard({
  country,
  medicalId,
  onSaveMedicalId,
  onTriggerSosAlert,
  t,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditingId, setIsEditingId] = useState(false);
  const [draftId, setDraftId] = useState(medicalId);
  const [countdown, setCountdown] = useState(0);
  const [sosSent, setSosSent] = useState(false);
  const [locationText, setLocationText] = useState('');

  const dispatchSosWithLocation = () => {
    setCountdown(0);
    setSosSent(true);

    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
          setLocationText(coords);
          if (onTriggerSosAlert) onTriggerSosAlert(coords);
        },
        () => {
          if (onTriggerSosAlert) onTriggerSosAlert('');
        },
        { timeout: 3500 }
      );
    } else if (onTriggerSosAlert) {
      onTriggerSosAlert('');
    }
  };

  useEffect(() => {
    if (!isOpen || countdown <= 0) return undefined;
    const timer = setTimeout(() => {
      if (countdown === 1) {
        dispatchSosWithLocation();
      } else {
        setCountdown((c) => c - 1);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [isOpen, countdown]);

  const handleTriggerSosButton = () => {
    setDraftId(medicalId);
    setIsEditingId(false);
    setSosSent(false);
    setLocationText('');
    setCountdown(5);
    setIsOpen(true);
  };

  const handleOpenMedicalIdOnly = () => {
    setDraftId(medicalId);
    setIsEditingId(false);
    setSosSent(false);
    setCountdown(0);
    setIsOpen(true);
  };

  const handleClose = () => {
    setCountdown(0);
    setIsOpen(false);
  };

  const handleSaveId = (e) => {
    e.preventDefault();
    onSaveMedicalId(draftId);
    setIsEditingId(false);
  };

  const smsBody = encodeURIComponent(
    `EMERGENCY SOS from ${medicalId.fullName || 'CareEase User'}. Blood Type: ${
      medicalId.bloodType
    }. Allergies: ${medicalId.allergies}.${locationText ? ` Location: ${locationText}` : ''}`
  );

  return (
    <section
      id="card-emergency-sos"
      aria-labelledby="heading-emergency-sos"
      className="bg-red-50/90 border-2 border-red-800 rounded-3xl p-5 sm:p-7 shadow-[0_8px_28px_-8px_rgba(185,28,28,0.18)]"
    >
      <div className="flex items-center gap-3.5 mb-5">
        <div className="w-14 h-14 rounded-2xl bg-red-700 text-white flex items-center justify-center shrink-0 shadow-sm">
          <AlertTriangle className="w-7 h-7" aria-hidden="true" />
        </div>
        <div>
          <h2 id="heading-emergency-sos" className="text-[26px] font-bold text-red-950 leading-tight">
            {t('emergencyTitle')}
          </h2>
          <p className="text-[20px] text-red-950">
            {t('emergencySubtitle', {
              country: country.name,
              number: country.emergencyNumber,
            })}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <button
          id="btn-emergency-sos"
          type="button"
          onClick={handleTriggerSosButton}
          className="w-full min-h-[84px] px-6 py-5 rounded-2xl bg-red-700 hover:bg-red-800 active:bg-red-900 active:scale-[0.99] border-2 border-red-950 text-white font-bold text-[24px] tracking-wide flex items-center justify-center gap-3 shadow-sm transition-all duration-150 cursor-pointer"
        >
          <AlertTriangle className="w-8 h-8 shrink-0" aria-hidden="true" />
          <span>{t('emergencyBtn')}</span>
        </button>

        <button
          id="btn-open-medical-id"
          type="button"
          onClick={handleOpenMedicalIdOnly}
          className="w-full min-h-[56px] px-5 py-3 rounded-2xl bg-white hover:bg-red-100/60 border-2 border-red-800 text-red-950 font-bold text-[20px] flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <HeartPulse className="w-6 h-6 text-red-700 shrink-0" aria-hidden="true" />
          <span>{t('viewMedicalId')}</span>
        </button>
      </div>

      {isOpen && (
        <div
          id="sos-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sos-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="w-full max-w-md bg-white border-4 border-red-700 rounded-3xl p-6 shadow-2xl my-auto">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 id="sos-modal-title" className="text-[28px] font-bold text-red-800 leading-tight">
                {t('emergencyModalTitle', { number: country.emergencyNumber })}
              </h3>
              <button
                id="btn-close-sos-top"
                type="button"
                aria-label={t('closeSafe')}
                onClick={handleClose}
                className="min-w-[56px] min-h-[56px] rounded-2xl border-2 border-slate-900 bg-slate-100 text-slate-900 flex items-center justify-center cursor-pointer hover:bg-slate-200"
              >
                <X className="w-7 h-7" aria-hidden="true" />
              </button>
            </div>

            {countdown > 0 && (
              <div
                id="sos-countdown-banner"
                className="mb-4 p-4 rounded-2xl bg-red-100 border-2 border-red-800 text-red-950 space-y-3"
              >
                <p className="text-[21px] font-bold">
                  Alerting Caretakers in {countdown}s...
                </p>
                <div className="flex gap-2">
                  <button
                    id="btn-cancel-sos-countdown"
                    type="button"
                    onClick={() => setCountdown(0)}
                    className="flex-1 min-h-[52px] rounded-xl bg-white border-2 border-slate-900 text-slate-900 font-bold text-[18px] cursor-pointer"
                  >
                    Cancel Alert
                  </button>
                  <button
                    id="btn-send-sos-now"
                    type="button"
                    onClick={dispatchSosWithLocation}
                    className="flex-1 min-h-[52px] rounded-xl bg-red-700 border-2 border-red-950 text-white font-bold text-[18px] cursor-pointer"
                  >
                    Send Now
                  </button>
                </div>
              </div>
            )}

            {sosSent && (
              <div
                id="sos-sent-banner"
                role="status"
                className="mb-4 p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-800 text-emerald-950"
              >
                <p className="text-[20px] font-bold">
                  SOS Alert sent to your Caretakers!
                </p>
                {locationText && (
                  <p className="text-[17px] font-bold mt-1 flex items-center gap-1.5">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                    <span>Location shared: {locationText}</span>
                  </p>
                )}
              </div>
            )}

            <ol className="space-y-2.5 text-[20px] text-slate-900 font-bold mb-5 list-decimal ps-6">
              <li>{t('sosStep1')}</li>
              <li>{t('sosStep2', { number: country.emergencyNumber })}</li>
              <li>{t('sosStep3')}</li>
            </ol>

            <div className="mb-5 p-4 rounded-2xl bg-slate-50 border-2 border-slate-800">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[20px] font-bold text-slate-900 flex items-center gap-2">
                  <HeartPulse className="w-6 h-6 text-red-700" aria-hidden="true" />
                  <span>{t('myMedicalId')}</span>
                </p>
                <button
                  id="btn-edit-medical-id"
                  type="button"
                  onClick={() => setIsEditingId((v) => !v)}
                  className="min-h-[44px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px] font-bold text-slate-900 cursor-pointer"
                >
                  {isEditingId ? t('cancel') : t('edit')}
                </button>
              </div>

              {isEditingId ? (
                <form id="form-medical-id" onSubmit={handleSaveId} className="space-y-2.5">
                  <input
                    id="input-medid-name"
                    type="text"
                    value={draftId.fullName}
                    onChange={(e) => setDraftId({ ...draftId, fullName: e.target.value })}
                    placeholder={t('nameLabel')}
                    aria-label={t('nameLabel')}
                    className="w-full min-h-[48px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px] text-slate-900"
                  />
                  <input
                    id="input-medid-blood"
                    type="text"
                    value={draftId.bloodType}
                    onChange={(e) => setDraftId({ ...draftId, bloodType: e.target.value })}
                    placeholder={t('bloodType')}
                    aria-label={t('bloodType')}
                    className="w-full min-h-[48px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px] text-slate-900"
                  />
                  <input
                    id="input-medid-allergies"
                    type="text"
                    value={draftId.allergies}
                    onChange={(e) => setDraftId({ ...draftId, allergies: e.target.value })}
                    placeholder={t('allergies')}
                    aria-label={t('allergies')}
                    className="w-full min-h-[48px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px] text-slate-900"
                  />
                  <input
                    id="input-medid-conditions"
                    type="text"
                    value={draftId.conditions}
                    onChange={(e) => setDraftId({ ...draftId, conditions: e.target.value })}
                    placeholder={t('conditions')}
                    aria-label={t('conditions')}
                    className="w-full min-h-[48px] px-3 rounded-xl border-2 border-slate-700 bg-white text-[18px] text-slate-900"
                  />
                  <button
                    id="btn-save-medical-id"
                    type="submit"
                    className="w-full min-h-[52px] rounded-xl bg-slate-900 text-white font-bold text-[18px] cursor-pointer"
                  >
                    {t('saveMedicalId')}
                  </button>
                </form>
              ) : (
                <dl className="space-y-1 text-[18px] text-slate-900">
                  <div>
                    <dt className="inline font-bold">{t('nameLabel')}: </dt>
                    <dd className="inline">{medicalId.fullName}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">{t('bloodType')}: </dt>
                    <dd className="inline">{medicalId.bloodType}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">{t('allergies')}: </dt>
                    <dd className="inline">{medicalId.allergies}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold">{t('conditions')}: </dt>
                    <dd className="inline">{medicalId.conditions}</dd>
                  </div>
                </dl>
              )}
            </div>

            <div className="space-y-3">
              <a
                id="link-call-emergency"
                href={`tel:${country.emergencyNumber}`}
                className="w-full min-h-[72px] px-5 py-4 rounded-2xl bg-red-700 hover:bg-red-800 border-2 border-red-950 text-white font-bold text-[24px] flex items-center justify-center gap-3 no-underline shadow-sm"
              >
                <PhoneCall className="w-7 h-7 shrink-0" aria-hidden="true" />
                <span>{t('callNumberNow', { number: country.emergencyNumber })}</span>
              </a>

              <a
                id="link-silent-sms"
                href={`sms:${country.emergencyNumber}?body=${smsBody}`}
                className="w-full min-h-[58px] px-5 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-800 text-amber-950 font-bold text-[20px] flex items-center justify-center gap-2.5 no-underline"
              >
                <MessageSquareWarning className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Silent Text for Help (SMS)</span>
              </a>

              {country.secondaryNumber && (
                <a
                  id="link-call-secondary-emergency"
                  href={`tel:${country.secondaryNumber}`}
                  className="w-full min-h-[60px] px-5 py-3 rounded-2xl bg-red-100 hover:bg-red-200 border-2 border-red-800 text-red-950 font-bold text-[20px] flex items-center justify-center gap-3 no-underline"
                >
                  <PhoneCall className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>
                    {country.secondaryLabel}: {country.secondaryNumber}
                  </span>
                </a>
              )}

              <button
                id="btn-close-sos"
                type="button"
                onClick={handleClose}
                className="w-full min-h-[60px] px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-900 text-slate-900 font-bold text-[20px] cursor-pointer"
              >
                {t('closeSafe')}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
