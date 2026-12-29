import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';

export default function PinPromptModal({ expectedPin, onSuccess, onCancel }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin === expectedPin) {
      onSuccess();
    } else {
      setError('Incorrect PIN. Default is 1234 unless changed.');
      setPin('');
    }
  };

  return (
    <div
      id="pin-prompt-modal"
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm bg-white border-4 border-slate-900 rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-[24px] font-bold text-slate-900 flex items-center gap-2">
            <Lock className="w-6 h-6 text-blue-900" aria-hidden="true" />
            <span>Caregiver PIN</span>
          </h2>
          <button
            id="btn-cancel-pin"
            type="button"
            aria-label="Cancel"
            onClick={onCancel}
            className="min-w-[56px] min-h-[56px] rounded-2xl border-2 border-slate-900 bg-slate-100 text-slate-900 flex items-center justify-center cursor-pointer"
          >
            <X className="w-7 h-7" aria-hidden="true" />
          </button>
        </div>

        <p className="text-[19px] text-slate-800 mb-4">
          Enter the 4-digit Caregiver PIN to unlock editing.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            id="input-caregiver-pin"
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            className="w-full min-h-[60px] px-4 rounded-2xl border-2 border-slate-800 bg-slate-50 text-center text-[28px] font-bold tracking-[0.5em] text-slate-900"
          />
          {error && <p className="text-[18px] font-bold text-red-800">{error}</p>}
          <button
            id="btn-submit-pin"
            type="submit"
            className="w-full min-h-[58px] rounded-2xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-[20px] cursor-pointer"
          >
            Unlock
          </button>
        </form>
      </div>
    </div>
  );
}
