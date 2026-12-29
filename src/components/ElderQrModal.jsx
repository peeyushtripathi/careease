import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, QrCode, Users, X } from 'lucide-react';
import { buildQrPayload } from '../utils/careStore';

export default function ElderQrModal({ elder, onClose }) {
  const [copied, setCopied] = useState(false);
  const qrValue = buildQrPayload(elder);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(elder.elderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div
      id="elder-qr-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-md bg-white border-4 border-blue-900 rounded-3xl p-6 shadow-2xl my-auto text-center">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 id="qr-modal-title" className="text-[24px] font-bold text-slate-900 flex items-center gap-2">
            <QrCode className="w-7 h-7 text-blue-900" aria-hidden="true" />
            <span>Caregiver QR Code</span>
          </h2>
          <button
            id="btn-close-qr-modal"
            type="button"
            aria-label="Close QR Code"
            onClick={onClose}
            className="min-w-[56px] min-h-[56px] rounded-2xl border-2 border-slate-900 bg-slate-100 text-slate-900 flex items-center justify-center cursor-pointer hover:bg-slate-200"
          >
            <X className="w-7 h-7" aria-hidden="true" />
          </button>
        </div>

        <p className="text-[19px] text-slate-800 mb-4">
          Ask your family member or caregiver to scan this QR code in Caretaker Mode to monitor your
          profile.
        </p>

        <div className="inline-flex p-5 bg-white border-2 border-slate-900 rounded-3xl mb-4">
          <QRCodeSVG value={qrValue} size={210} level="M" />
        </div>

        <div className="p-4 rounded-2xl bg-blue-50 border-2 border-blue-900 mb-4">
          <p className="text-[17px] font-bold text-blue-950">Pairing Code</p>
          <p id="elder-pair-code" dir="ltr" className="text-[26px] font-bold text-slate-900 tracking-wider">
            {elder.elderId}
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 text-[18px] font-bold text-slate-800 mb-4">
          <Users className="w-5 h-5 text-blue-900" aria-hidden="true" />
          <span>
            Linked Caretakers: {elder.caregiverIds ? elder.caregiverIds.length : 0}
          </span>
        </div>

        <button
          id="btn-copy-elder-code"
          type="button"
          onClick={handleCopyCode}
          className="w-full min-h-[58px] px-5 py-3 rounded-2xl bg-blue-900 hover:bg-blue-950 border-2 border-blue-950 text-white font-bold text-[20px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Copy className="w-6 h-6" aria-hidden="true" />
          <span>{copied ? 'Copied Pairing Code!' : 'Copy Pairing Code'}</span>
        </button>
      </div>
    </div>
  );
}
