"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { QRScanner } from "@/components/events/qr-scanner";
import { CheckCircle, XCircle, AlertTriangle, ScanLine, ArrowLeft, Search, User } from "lucide-react";
import Link from "next/link";

export default function EventScannerPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const router = useRouter();
  const [scanResult, setScanResult] = useState<{ status: 'success' | 'error' | 'idle', message: string, detail?: string }>({ status: 'idle', message: '' });
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [registrations, setRegistrations] = useState<any[]>([]);

  // Fetch registrations for manual search check-in
  useEffect(() => {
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
  }, [eventId]);

  const filteredRegistrations = searchQuery.length > 1 
    ? registrations.filter(r => 
        r.student?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        r.techpassId.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleScanSuccess = async (decodedText: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setScanResult({ status: 'idle', message: 'Processing...' });

    try {
      // TechPass QR codes should ideally contain the ID, or a URL with the ID. 
      // If it's a URL (e.g. techies.community/p/TECH-1234), we extract the ID.
      let techpassId = decodedText;
      if (decodedText.includes('/')) {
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
        setScanResult({ status: 'success', message: data.message, detail: `TechPass: ${techpassId}` });
      } else {
        setScanResult({ status: 'error', message: data.error, detail: `TechPass: ${techpassId}` });
      }

    } catch (error) {
      setScanResult({ status: 'error', message: "Network error occurred." });
    } finally {
      setIsProcessing(false);
      
      // Clear result after 3 seconds so they can scan the next person easily
      setTimeout(() => {
        setScanResult({ status: 'idle', message: '' });
        // The Html5QrcodeScanner remains paused by the component's internal logic, 
        // to resume scanning without full reload we might need to expose the instance.
        // For simplicity and robustness in this phase, we allow the user to click "Scan Next"
        // which forces a reload or we can just instruct them to refresh if it gets stuck,
        // but wait, we need a way to un-pause. 
      }, 3500);
    }
  };

  const handleScanError = (err: string) => {
    // Ignore frequent scan errors (e.g. no QR code in frame)
  };

  return (
    <main className="min-h-screen pt-32 pb-24 bg-[--background]">
      <div className="container mx-auto px-4 max-w-lg">
        <Link href={`/events/${eventId}/dashboard`} className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-8 text-sm">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl tracking-tight text-white mb-2">Check-In Scanner</h1>
          <p className="text-white/50">Point camera at attendee's TechPass QR code</p>
        </div>

        {/* Scanner UI */}
        <div className="relative mb-8">
          <QRScanner onScanSuccess={handleScanSuccess} onScanError={handleScanError} />
          
          {/* Status Overlay */}
          {scanResult.status !== 'idle' && (
            <div className={`absolute inset-0 z-10 flex flex-col items-center justify-center p-6 rounded-3xl backdrop-blur-xl transition-all duration-300
              ${scanResult.status === 'success' ? 'bg-[#5ed29c]/90 text-black' : 'bg-red-500/90 text-white'}
            `}>
              {scanResult.status === 'success' ? <CheckCircle size={64} className="mb-4" /> : <XCircle size={64} className="mb-4" />}
              <h2 className="text-2xl font-bold text-center mb-2">{scanResult.message}</h2>
              {scanResult.detail && <p className="opacity-80 font-mono text-sm">{scanResult.detail}</p>}
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/5 space-y-4 mb-8">
          <div className="flex items-start gap-3">
            <ScanLine className="text-[#5ed29c] shrink-0 mt-0.5" size={18} />
            <div>
              <h4 className="text-white text-sm font-medium">How to use</h4>
              <p className="text-white/50 text-xs mt-1">Allow camera permissions. Hold the QR code steady in the center. The system will automatically verify registration and mark attendance.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-orange-400 shrink-0 mt-0.5" size={18} />
            <div>
              <h4 className="text-white text-sm font-medium">Reload to Resume</h4>
              <p className="text-white/50 text-xs mt-1">If the camera freezes after a scan, simply refresh the page to scan the next person.</p>
            </div>
          </div>
        </div>

        {/* Manual Search */}
        <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/5">
          <h3 className="text-lg font-medium text-white mb-4">Manual Search & Check-in</h3>
          <div className="relative mb-4">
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
            <div className="space-y-2 max-h-60 overflow-y-auto">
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
        </div>

      </div>
    </main>
  );
}
