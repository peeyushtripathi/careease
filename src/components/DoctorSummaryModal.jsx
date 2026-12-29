import React from 'react';
import { Printer, X } from 'lucide-react';

export default function DoctorSummaryModal({ elder, country, onClose }) {
  const meds = elder.medicines || [];
  const vitals = elder.vitals || [];
  const reports = elder.reports || [];
  const checkIns = elder.checkInDates || [];

  return (
    <div
      id="doctor-summary-modal"
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        id="doctor-summary-printable"
        className="w-full max-w-lg bg-white border-4 border-slate-900 rounded-3xl p-6 shadow-2xl my-auto text-slate-900"
      >
        <div className="flex items-center justify-between gap-3 mb-4 no-print">
          <h2 className="text-[24px] font-bold">Doctor Visit Summary</h2>
          <button
            id="btn-close-doctor-summary"
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="min-w-[56px] min-h-[56px] rounded-2xl border-2 border-slate-900 bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-7 h-7" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b-2 border-slate-300 pb-3 mb-4">
          <h3 className="text-[24px] font-bold">{elder.medicalId?.fullName || elder.name}</h3>
          <p className="text-[17px] text-slate-700">
            CareEase Summary &bull; {country?.flag} {country?.name} &bull; Generated{' '}
            {new Date().toLocaleDateString()}
          </p>
        </div>

        <div className="space-y-4 text-[18px]">
          <div>
            <h4 className="font-bold text-blue-950 mb-1">Medical ID</h4>
            <p>
              <strong>Blood Type:</strong> {elder.medicalId?.bloodType || '—'} &bull;{' '}
              <strong>Allergies:</strong> {elder.medicalId?.allergies || '—'}
            </p>
            <p>
              <strong>Conditions:</strong> {elder.medicalId?.conditions || '—'}
            </p>
          </div>

          <div>
            <h4 className="font-bold text-blue-950 mb-1">
              Active Medications ({meds.length})
            </h4>
            <ul className="list-disc pl-5 space-y-1">
              {meds.map((m) => (
                <li key={m.id}>
                  <strong>{m.name}</strong> — {m.period}, {m.tabletsPerDose || 1}{' '}
                  {(m.tabletsPerDose || 1) === 1 ? 'tablet' : 'tablets'} {m.dosage}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-blue-950 mb-1">
              Recent Vitals ({vitals.length} logged) &amp; Check-ins ({checkIns.length} days)
            </h4>
            {vitals.length === 0 ? (
              <p className="text-slate-700">No vitals logged yet.</p>
            ) : (
              <ul className="list-disc pl-5 space-y-1">
                {vitals.slice(0, 5).map((v) => (
                  <li key={v.id}>
                    {v.date} ({v.time}): BP {v.bpSystolic}/{v.bpDiastolic} mmHg, Sugar {v.bloodSugar}{' '}
                    mg/dL
                  </li>
                ))}
              </ul>
            )}
          </div>

          {reports.length > 0 && (
            <div>
              <h4 className="font-bold text-blue-950 mb-1">Saved Reports &amp; Prescriptions</h4>
              <ul className="list-disc pl-5 space-y-1">
                {reports.slice(0, 5).map((r) => (
                  <li key={r.id}>
                    [{r.type}] {r.title} ({r.date})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-3 no-print">
          <button
            id="btn-print-doctor-summary"
            type="button"
            onClick={() => window.print()}
            className="flex-1 min-h-[56px] px-4 rounded-2xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-[19px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-5 h-5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[56px] px-5 rounded-2xl bg-slate-100 border-2 border-slate-900 font-bold text-[19px] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
