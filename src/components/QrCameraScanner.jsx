import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera } from 'lucide-react';

export default function QrCameraScanner({ onScanSuccess }) {
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, []);

  const handleStartCamera = async () => {
    setError('');
    try {
      const scanner = new Html5Qrcode('qr-reader-container');
      scannerRef.current = scanner;
      setScanning(true);
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          scanner.stop().catch(() => {});
          scannerRef.current = null;
          setScanning(false);
          onScanSuccess(decodedText);
        },
        () => {}
      );
    } catch {
      setScanning(false);
      setError('Camera unavailable on this device. Please paste the QR code or Elder ID below.');
    }
  };

  const handleStopCamera = () => {
    if (scannerRef.current) {
      scannerRef.current.stop().catch(() => {});
      scannerRef.current = null;
    }
    setScanning(false);
  };

  return (
    <div className="mb-4 space-y-2.5">
      {!scanning ? (
        <button
          id="btn-start-camera-qr"
          type="button"
          onClick={handleStartCamera}
          className="w-full min-h-[54px] px-4 rounded-2xl border-2 border-slate-800 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-[18px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Camera className="w-5 h-5" aria-hidden="true" />
          <span>Scan QR with Camera</span>
        </button>
      ) : (
        <button
          id="btn-stop-camera-qr"
          type="button"
          onClick={handleStopCamera}
          className="w-full min-h-[50px] px-4 rounded-2xl border-2 border-red-800 bg-red-50 text-red-900 font-bold text-[18px] cursor-pointer"
        >
          Stop Camera
        </button>
      )}

      <div
        id="qr-reader-container"
        className={scanning ? 'w-full rounded-2xl overflow-hidden border-2 border-slate-800' : 'hidden'}
      />

      {error && (
        <p className="text-[16px] font-bold text-amber-900 bg-amber-50 border border-amber-800 rounded-xl p-2.5">
          {error}
        </p>
      )}
    </div>
  );
}
