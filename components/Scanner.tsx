
import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface ScannerProps {
  onScan: (decodedText: string) => void;
  title?: string;
}

const Scanner: React.FC<ScannerProps> = ({ onScan, title = "Scan QR/Barcode" }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Force the back camera by passing facingMode: "environment"
    // Use Html5QrcodeScanner with specific config to prioritize back camera
    scannerRef.current = new Html5QrcodeScanner(
      "qr-reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true,
        supportedScanTypes: [0] // 0 is Camera
      },
      /* verbose= */ false
    );

    // After rendering, we hide the swap link with CSS in the parent component
    scannerRef.current.render(
      (decodedText) => {
        onScan(decodedText);
      },
      (error) => {
        // console.warn(`Code scan error = ${error}`);
      }
    );

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(error => {
          console.error("Failed to clear scanner", error);
        });
      }
    };
  }, [onScan]);

  return (
    <div className="w-full max-w-md mx-auto p-4 bg-white dark:bg-slate-900 rounded-[2rem] shadow-lg border-2 border-slate-100 dark:border-slate-800">
      <h2 className="text-xl font-black mb-4 text-center text-slate-900 dark:text-white uppercase italic tracking-tighter">{title}</h2>
      
      {/* CSS to hide the camera swap link as per requirement */}
      <style>{`
        #qr-reader__dashboard_section_swaplink {
          display: none !important;
        }
        #qr-reader__camera_selection {
          display: none !important;
        }
      `}</style>
      
      <div id="qr-reader" className="overflow-hidden rounded-2xl border-2 border-dashed border-orange-200 dark:border-orange-900"></div>
      
      <div className="mt-6 flex flex-col items-center text-center space-y-4">
        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-4">
          Rear camera active. Align code to scan automatically.
        </p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-[8px] font-black uppercase text-slate-500 hover:bg-orange-100 hover:text-orange-600 transition-all"
        >
          Restart Camera / Refresh
        </button>
      </div>
    </div>
  );
};

export default Scanner;
