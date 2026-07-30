"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { Html5Qrcode } from "html5-qrcode";
import jsQR from "jsqr";
import { X, ImageUp, ScanLine, RefreshCw, CheckCircle2, AlertCircle, Search, User } from "lucide-react";

export function CheckInScannerModal({
  isOpen,
  onClose,
  eventId
}: {
  isOpen: boolean;
  onClose: () => void;
  eventId: string;
}) {
  const [scanMessage, setScanMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Filters and Selection
  const [searchQuery, setSearchQuery] = useState("");
  const [registrations, setRegistrations] = useState<any[]>([]);

  // Camera Management
  const [cameras, setCameras] = useState<{id: string, label: string}[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch registrations for manual search check-in
  useEffect(() => {
    if (!isOpen) return;
    const fetchRegistrations = async () => {
      try {
        const res = await fetch(`/api/events/${eventId}/registrations`);
        if (res.ok) {
          const data = await res.json();
          // Filter out only approved since they are the ones eligible for check-in
          setRegistrations(data.filter((r: any) => r.status === 'approved' || r.status === 'checked_in'));
        }
      } catch (err) {
        console.error("Failed to load registrations for manual search");
      }
    };
    fetchRegistrations();
  }, [eventId, isOpen]);

  const filteredRegistrations = searchQuery.length > 1 
    ? registrations.filter(r => 
        r.student?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        r.techpassId.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  // Escape closes the modal
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  // Lock body scroll while the modal is open
  useEffect(() => {
    if (isOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isOpen]);

  const handleScanSuccess = useCallback(async (decodedText: string) => {
    if (isProcessing) return;
    setIsProcessing(true);

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }

    try {
      let techpassId = decodedText;
      
      // If it's a URL or JSON object, try to extract ID
      if (decodedText.startsWith("{")) {
         try {
           const parsed = JSON.parse(decodedText);
           if (parsed.techpassId) techpassId = parsed.techpassId;
         } catch(e) {}
      } else if (decodedText.includes('/')) {
        const parts = decodedText.split('/');
        techpassId = parts[parts.length - 1];
      }

      const res = await fetch(`/api/events/${eventId}/attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ techpassId }),
      });

      const data = await res.json();

      if (res.ok) {
        setScanMessage({ type: 'success', text: data.message || `Checked in ${techpassId}` });
        
        // Update local registrations state so manual search reflects it
        setRegistrations(prev => prev.map(r => r.techpassId === techpassId ? { ...r, status: 'checked_in' } : r));
      } else {
        setScanMessage({ type: 'error', text: data.error || `Failed to check in ${techpassId}` });
      }
    } catch (e) {
      setScanMessage({ type: 'error', text: "Network error occurred." });
    } finally {
      setIsProcessing(false);
    }
  }, [eventId, isProcessing]);

  useEffect(() => {
    if (scanMessage) {
      const t = setTimeout(() => setScanMessage(null), 3000);
      return () => clearTimeout(t);
    }
  }, [scanMessage]);

  useEffect(() => {
    if (!isOpen) {
      setSelectedCameraId(null);
      return;
    }

    let html5QrCode: Html5Qrcode | null = null;
    let isMounted = true;

    const initScanner = async () => {
      try {
        const devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0 && isMounted) {
          setCameras(devices);
          
          let camId = selectedCameraId;
          if (!camId) {
             const backCam = devices.find(d => d.label.toLowerCase().includes("back") || d.label.toLowerCase().includes("environment"));
             camId = backCam ? backCam.id : devices[0].id;
             setSelectedCameraId(camId);
          }

          if (camId) {
            html5QrCode = new Html5Qrcode("checkin-qr-reader");
            await html5QrCode.start(
              camId,
              { fps: 10, qrbox: { width: 250, height: 250 } },
              (decodedText: string) => {
                handleScanSuccess(decodedText);
              },
              (errorMessage: string) => {
                // ignore
              }
            );
          }
        }
      } catch (err) {
        // Failed to start scanner
      }
    };

    const timer = setTimeout(() => {
      initScanner();
    }, 100);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().then(() => {
          html5QrCode!.clear();
        }).catch(e => { /* Ignore */ });
      }
    };
  }, [isOpen, selectedCameraId, handleScanSuccess]);

  // Handle Image Upload Scanning
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          if (!context) return;
          canvas.width = img.width;
          canvas.height = img.height;
          context.drawImage(img, 0, 0, img.width, img.height);
          const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert"
          });
          if (code) {
            handleScanSuccess(code.data);
          } else {
            setScanMessage({ type: 'error', text: "No QR code found. Please ensure the code is clear." });
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <>
      <div
        className="scan-overlay"
        data-open={isOpen}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        aria-hidden={!isOpen}
        style={{ zIndex: 100 }}
      >
        <div
          className="scan-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Scan TechPass"
        >
          <div className="scan-head">
            <div className="scan-head-title">
              <span className="scan-dot" data-live={isOpen} />
              <div>
                <h2 className="text-xl font-heading text-white tracking-normal leading-none">Event Check-in</h2>
                <p className="font-display text-[10px] uppercase tracking-[0.2em] opacity-50 mt-1.5">Point camera at QR code</p>
              </div>
            </div>
            <button onClick={onClose} className="scan-close press" aria-label="Close scanner">
              <X size={16} />
            </button>
          </div>

          <div className="scan-body overflow-y-auto max-h-[70vh]">
            <div className="scan-viewfinder">
              {isOpen && (
                <>
                  <div className="scan-line" />
                  <div className="scan-corners">
                    <span /><span /><span /><span />
                  </div>
                </>
              )}
              <div id="checkin-qr-reader" className="w-full"></div>
            </div>

            {cameras.length > 1 && (
               <button 
                 onClick={() => {
                   const currentIndex = cameras.findIndex(c => c.id === selectedCameraId);
                   const nextIndex = (currentIndex + 1) % cameras.length;
                   setSelectedCameraId(cameras[nextIndex].id);
                 }}
                 className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 py-2.5 text-[13px] font-medium transition-colors text-white/80 hover:text-white"
               >
                 <RefreshCw size={14} /> Switch Camera
               </button>
            )}

            <div className="flex items-center gap-3 mt-4">
              <div className="flex-1 h-px bg-white/10" />
              <span className="font-display text-[10px] uppercase tracking-[0.2em] opacity-40">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImageUpload}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="press w-full flex items-center justify-center rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] px-4 py-2.5 gap-2 text-white/80 hover:bg-white/[0.08] hover:text-white cursor-pointer transition-colors mt-4"
            >
              <ImageUp size={15} />
              <span className="text-sm font-medium">Upload QR image instead</span>
            </button>

            <div className="flex items-center gap-3 mt-4">
              <div className="flex-1 h-px bg-white/10" />
              <span className="font-display text-[10px] uppercase tracking-[0.2em] opacity-40">manual search</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <div className="mt-4 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
              <input
                type="text"
                placeholder="Search by name or TechPass ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-[12.8px] bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#5ed29c] placeholder:text-white/40"
              />
            </div>

            {searchQuery.length > 1 && (
              <div className="space-y-2 mt-4 max-h-60 overflow-y-auto">
                {filteredRegistrations.length === 0 ? (
                  <p className="text-white/40 text-sm text-center py-4">No approved attendees found.</p>
                ) : (
                  filteredRegistrations.map(reg => (
                    <div key={reg.id} className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/50">
                          <User size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{reg.student?.name || "Unknown"}</p>
                          <p className="text-xs text-white/40 font-mono">{reg.techpassId}</p>
                        </div>
                      </div>
                      {reg.status === 'checked_in' ? (
                        <span className="text-xs text-blue-400 font-medium px-2 py-1 bg-blue-500/10 rounded-md border border-blue-500/20">Checked In</span>
                      ) : (
                        <button 
                          onClick={() => {
                            setSearchQuery("");
                            handleScanSuccess(reg.techpassId);
                          }}
                          className="text-xs font-semibold bg-[#5ed29c]/10 text-[#5ed29c] hover:bg-[#5ed29c]/20 px-3 py-1.5 rounded-md border border-[#5ed29c]/20 transition-colors"
                        >
                          Check In
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
            
            <p className="flex items-center gap-1.5 justify-center mt-6 mb-2 text-white/30 text-[12px]">
              <ScanLine size={12} /> Scans stay open — keep going to add multiple attendees
            </p>
          </div>
        </div>
      </div>
      <div id="checkin-qr-reader-hidden" className="hidden" aria-hidden="true"></div>

      {/* Global Toast Notification */}
      {scanMessage && (
        <div className={`fixed top-8 right-1/2 translate-x-1/2 md:translate-x-0 md:right-8 z-[200] p-4 rounded-[16px] flex items-center gap-3 backdrop-blur-xl shadow-2xl rise ${scanMessage.type === 'success' ? 'bg-[#0f2119]/95 text-[#5ed29c] shadow-[inset_0_0_0_1px_rgba(94,210,156,0.3)]' : 'bg-[#290d0d]/95 text-red-400 shadow-[inset_0_0_0_1px_rgba(239,68,68,0.3)]'}`}>
          {scanMessage.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="text-[15px] font-medium tracking-tight whitespace-nowrap">{scanMessage.text}</span>
        </div>
      )}
    </>
  );
}
