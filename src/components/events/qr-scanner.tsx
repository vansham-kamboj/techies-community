"use client";

import { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (errorMessage: string) => void;
}

export function QRScanner({ onScanSuccess, onScanError }: QRScannerProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Prevent multiple initializations in React 18 strict mode
    if (!scannerRef.current) {
      scannerRef.current = new Html5QrcodeScanner(
        "qr-reader",
        { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          showTorchButtonIfSupported: true
        },
        false
      );

      scannerRef.current.render(
        (decodedText) => {
          // Pause the scanner to prevent multiple rapid scans of the same code
          scannerRef.current?.pause(true);
          onScanSuccess(decodedText);
          
          // Resume after a short delay (or let parent handle resume via a separate mechanism if needed)
          // For safety, we'll let the parent handle the UX flow, and the scanner will remain paused
          // until the parent component decides what to do (e.g., showing a success modal).
        },
        (errorMessage) => {
          if (onScanError) {
            onScanError(errorMessage);
          }
        }
      );
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(error => {
          // Failed to clear scanner
        });
        scannerRef.current = null;
      }
    };
  }, [onScanSuccess, onScanError]);

  // We add some global CSS overrides to make the html5-qrcode UI look slightly better
  // since it injects its own DOM elements.
  return (
    <div className="relative bg-black rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_50px_-12px_rgba(94,210,156,0.3)]">
      <style dangerouslySetInnerHTML={{__html: `
        #qr-reader { width: 100%; border: none !important; }
        #qr-reader__scan_region { background: #000; min-height: 300px; }
        #qr-reader__dashboard { background: #0a0d0c; color: white; padding: 1rem; }
        #qr-reader__dashboard_section_csr button { 
          background: #5ed29c; color: black; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer;
        }
        #qr-reader__dashboard_section_swaplink { color: #5ed29c; text-decoration: none; margin-top: 8px; display: inline-block; }
        #qr-reader video { object-fit: cover; }
      `}} />
      <div id="qr-reader" />
    </div>
  );
}

export function resumeScanner() {
    // helper if needed
}
