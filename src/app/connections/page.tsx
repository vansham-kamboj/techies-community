"use client";

import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { Html5Qrcode } from "html5-qrcode";
import jsQR from "jsqr";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";
import {
  Camera,
  Download,
  Upload,
  Trash2,
  Copy,
  ExternalLink,
  Search,
  Filter,
  Users,
  Building,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  X,
  ImageUp,
  ScanLine,
  Mail,
  RefreshCw,
  MessageCircle,
  UserPlus
} from "lucide-react";
import { FaInstagram, FaLinkedin, FaGithub } from "react-icons/fa";

import { sanitizeTechPassData, TechPassData } from "@/lib/utils";

export default function ConnectionsHub() {
  const [connections, setConnections] = useState<TechPassData[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanMessage, setScanMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Filters and Selection
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExpertise, setSelectedExpertise] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "alphabetical">("newest");

  // Camera Management
  const [cameras, setCameras] = useState<{id: string, label: string}[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const closeScanner = useCallback(() => setScannerOpen(false), []);

  // Escape closes the modal
  useEffect(() => {
    if (!scannerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeScanner();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scannerOpen, closeScanner]);

  // Lock body scroll while the modal is open
  useEffect(() => {
    if (scannerOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [scannerOpen]);

  useEffect(() => {
    setIsClient(true);
    fetchConnections();
  }, []);

  const fetchConnections = async () => {
    try {
      const res = await fetch("/api/connections");
      if (res.ok) {
        const data = await res.json();
        setConnections(data);

        // Sync legacy localStorage if exists
        const saved = localStorage.getItem("techies_connections");
        if (saved) {
          try {
            const localConns: TechPassData[] = JSON.parse(saved);
            const legacyIds = localConns.map(c => c.techpassId).filter(id => !id.startsWith("LEGACY-"));
            if (legacyIds.length > 0) {
              await fetch("/api/connections/sync", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ techpassIds: legacyIds })
              });
            }
            // Clear legacy storage after sync attempt
            localStorage.removeItem("techies_connections");
            
            // Re-fetch to get merged list
            const finalRes = await fetch("/api/connections");
            if (finalRes.ok) {
              setConnections(await finalRes.json());
            }
          } catch (err) {
            // Failed to sync
          }
        }
      } else {
        // Fallback for unauthenticated or errors
        const saved = localStorage.getItem("techies_connections");
        if (saved) setConnections(JSON.parse(saved));
      }
    } catch (e) {
      setScanMessage({ type: 'error', text: "Failed to fetch network connections." });
    }
  };

  const saveContact = (conn: TechPassData) => {
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${conn.name}\nORG:${conn.organization || ''}\nTITLE:${conn.designation || ''}\nTEL;TYPE=CELL:${conn.whatsapp || ''}\nEMAIL:${conn.email || ''}\nEND:VCARD`;
    const blob = new Blob([vcard], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${conn.name.replace(/\s+/g, '_')}.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const addConnection = (data: TechPassData) => {
    setConnections(prev => {
      if (prev.some(c => c.techpassId === data.techpassId)) {
        return prev;
      }
      return [{ ...data, scannedAt: new Date().toISOString() }, ...prev];
    });
  };

  const handleScanSuccess = React.useCallback(async (decodedText: string) => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
    try {
      // Check for legacy
      if (decodedText.startsWith("https://wa.me/")) {
        setScanMessage({ type: 'success', text: "Legacy TechPass detected. WhatsApp number saved." });
        const waNumber = decodedText.replace("https://wa.me/", "");
        addConnection({
          techpassId: `LEGACY-${Date.now()}`,
          name: "Legacy Contact",
          designation: "",
          organization: "",
          expertise: [],
          instagram: "",
          linkedin: "",
          github: "",
          whatsapp: waNumber,
          email: "",
          createdAt: new Date().toISOString(),
        });
        return;
      }

      const rawData = JSON.parse(decodedText);
      const data = sanitizeTechPassData(rawData);
      
      if (data && data.techpassId) {
        addConnection(data);
        setScanMessage({ type: 'success', text: `Scanned ${data.name || 'contact'} successfully!` });
        
        // Save to cloud
        await fetch("/api/connections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ techpassId: data.techpassId })
        }).catch(() => {});

      } else {
        throw new Error("Invalid format");
      }
    } catch (e) {
      setScanMessage({ type: 'error', text: "Invalid QR Code detected." });
    }
  }, []);

  useEffect(() => {
    if (scanMessage) {
      const t = setTimeout(() => setScanMessage(null), 3000);
      return () => clearTimeout(t);
    }
  }, [scanMessage]);

  useEffect(() => {
    if (!scannerOpen) {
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
            html5QrCode = new Html5Qrcode("qr-reader");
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
  }, [scannerOpen, selectedCameraId, handleScanSuccess]);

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

  // Analytics
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = today.substring(0, 7);

    let scansToday = 0;
    let scansThisMonth = 0;
    const orgs = new Set<string>();
    const expCount: Record<string, number> = {};

    connections.forEach(c => {
      if (c.scannedAt?.startsWith(today)) scansToday++;
      if (c.scannedAt?.startsWith(thisMonth)) scansThisMonth++;
      if (c.organization) orgs.add(c.organization.toLowerCase());

      c.expertise.forEach(e => {
        expCount[e] = (expCount[e] || 0) + 1;
      });
    });

    const commonExp = Object.entries(expCount).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);

    return {
      total: connections.length,
      scansToday,
      scansThisMonth,
      uniqueOrgs: orgs.size,
      commonExp
    };
  }, [connections]);

  // Filtering and Sorting
  const filteredConnections = useMemo(() => {
    return connections
      .filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.designation.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesExp = selectedExpertise ? c.expertise.includes(selectedExpertise) : true;
        return matchesSearch && matchesExp;
      })
      .sort((a, b) => {
        if (sortBy === "alphabetical") return a.name.localeCompare(b.name);
        if (sortBy === "oldest") return new Date(a.scannedAt || 0).getTime() - new Date(b.scannedAt || 0).getTime();
        return new Date(b.scannedAt || 0).getTime() - new Date(a.scannedAt || 0).getTime();
      });
  }, [connections, searchQuery, selectedExpertise, sortBy]);

  const allExpertiseOptions = useMemo(() => {
    const s = new Set<string>();
    connections.forEach(c => c.expertise.forEach(e => s.add(e)));
    return Array.from(s);
  }, [connections]);

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredConnections.length && filteredConnections.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredConnections.map(c => c.techpassId)));
    }
  };

  const exportData = (format: 'csv' | 'xlsx') => {
    const dataToExport = selectedIds.size > 0
      ? filteredConnections.filter(c => selectedIds.has(c.techpassId))
      : filteredConnections;

    if (dataToExport.length === 0) return;

    const worksheet = XLSX.utils.json_to_sheet(dataToExport.map(c => ({
      ...c,
      expertise: c.expertise.join(", ")
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Connections");

    const today = new Date().toISOString().split('T')[0];

    if (format === 'csv') {
      const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
      const blob = new Blob([csvOutput], { type: "text/csv;charset=utf-8" });
      saveAs(blob, `techies-connections-${today}.csv`);
    } else {
      const excelOutput = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelOutput], { type: "application/octet-stream" });
      saveAs(blob, `techies-connections-${today}.xlsx`);
    }
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const workbook = XLSX.read(bstr, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);

      let added = 0;
      let skipped = 0;
      
      data.forEach(row => {
        const sanitized = sanitizeTechPassData(row);
        if (sanitized && sanitized.techpassId) {
          if (!connections.some(c => c.techpassId === sanitized.techpassId)) {
            addConnection(sanitized);
            added++;
          }
        } else {
          skipped++;
        }
      });
      
      let msg = `Imported ${added} new connections.`;
      if (skipped > 0) {
        msg += ` Skipped ${skipped} invalid.`;
      }
      setScanMessage({ type: 'success', text: msg });
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const deleteSelected = () => {
    if (confirm(`Are you sure you want to delete ${selectedIds.size} connections?`)) {
      setConnections(connections.filter(c => !selectedIds.has(c.techpassId)));
      setSelectedIds(new Set());
    }
  };

  if (!isClient) return <div className="p-8 text-center bg-[#0a0a0a] text-white min-h-screen">Loading Connections Hub...</div>;

  const handleSpotlight = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--x', `${e.clientX - rect.left}px`);
    target.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white relative flex flex-col">
      <SiteHeader />

      {/* Ambient background glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-[800px] h-[800px] bg-[#5ed29c]/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-[600px] h-[600px] bg-[#5ed29c]/5 rounded-full blur-[120px]" />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-20 pt-[120px] relative z-10">
        {/* Title row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading flex items-center gap-2 tracking-normal">
              <Users className="text-[#5ed29c]" /> Connections Hub
            </h1>
            <p className="font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mt-1">Your offline networking CRM</p>
          </div>
          <div className="hidden md:flex gap-4">
            <button
              onClick={() => setScannerOpen(true)}
              onMouseMove={handleSpotlight}
              className="spotlight-item press flex items-center rounded-[12.8px] bg-white py-1.5 pl-4 pr-1.5 gap-2.5 text-black hover:bg-[#e2e8f0] cursor-pointer transition-colors"
            >
              <span className="text-sm font-medium relative z-10">Scan TechPass</span>
              <span className="flex items-center justify-center w-[30px] h-[30px] rounded-[9.6px] bg-[#1c1f26]">
                <Camera size={14} color="#fff" />
              </span>
            </button>
          </div>
        </div>

        {/* Removed extra main tag, using the one above */}

        {/* TechPass Scanner Modal */}
        <div
          className="scan-overlay"
          data-open={scannerOpen}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeScanner();
          }}
          aria-hidden={!scannerOpen}
        >
          <div
            className="scan-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Scan TechPass"
          >
            <div className="scan-head">
              <div className="scan-head-title">
                <span className="scan-dot" data-live={scannerOpen} />
                <div>
                  <h2 className="text-xl font-heading text-white tracking-normal leading-none">Scan TechPass</h2>
                  <p className="font-display text-[10px] uppercase tracking-[0.2em] opacity-50 mt-1.5">Point camera at QR code</p>
                </div>
              </div>
              <button onClick={closeScanner} className="scan-close press" aria-label="Close scanner">
                <X size={16} />
              </button>
            </div>

            <div className="scan-body">
              <div className="scan-viewfinder">
                {scannerOpen && (
                  <>
                    <div className="scan-line" />
                    <div className="scan-corners">
                      <span /><span /><span /><span />
                    </div>
                  </>
                )}
                <div id="qr-reader" className="w-full"></div>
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

              {/* Notifications have been moved to a fixed global toast */}

              <p className="flex items-center gap-1.5 justify-center mt-4 text-white/30 text-[12px]">
                <ScanLine size={12} /> Scans stay open — keep going to add multiple contacts
              </p>
            </div>
          </div>
        </div>
        <div id="qr-reader-hidden" className="hidden" aria-hidden="true"></div>

        {/* Dashboard Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div onMouseMove={handleSpotlight} className="spotlight-card rise bg-white/[0.04] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-20px_rgba(0,0,0,0.9)] p-5 rounded-[16px]">
            <p className="flex items-center gap-2 mb-2 font-display text-[11px] uppercase tracking-[0.2em] opacity-50"><Users size={12} /> Total</p>
            <p className="text-3xl font-medium mt-1 text-white">{stats.total}</p>
          </div>
          <div onMouseMove={handleSpotlight} className="spotlight-card rise bg-white/[0.04] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-20px_rgba(0,0,0,0.9)] p-5 rounded-[16px]" style={{ ['--rise-delay' as string]: '40ms' }}>
            <p className="flex items-center gap-2 mb-2 font-display text-[11px] uppercase tracking-[0.2em] opacity-50"><Building size={12} /> Orgs</p>
            <p className="text-3xl font-medium mt-1 text-white">{stats.uniqueOrgs}</p>
          </div>
          <div onMouseMove={handleSpotlight} className="spotlight-card rise bg-white/[0.04] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-20px_rgba(0,0,0,0.9)] p-5 rounded-[16px]" style={{ ['--rise-delay' as string]: '80ms' }}>
            <p className="flex items-center gap-2 mb-2 font-display text-[11px] uppercase tracking-[0.2em] opacity-50"><Camera size={12} /> Scans Today</p>
            <p className="text-3xl font-medium mt-1 text-[#5ed29c]">{stats.scansToday}</p>
          </div>
          <div onMouseMove={handleSpotlight} className="spotlight-card rise bg-white/[0.04] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-20px_rgba(0,0,0,0.9)] p-5 rounded-[16px]" style={{ ['--rise-delay' as string]: '120ms' }}>
            <p className="flex items-center gap-2 mb-2 font-display text-[11px] uppercase tracking-[0.2em] opacity-50"><Briefcase size={12} /> Top Skills</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              {stats.commonExp.length > 0 ? stats.commonExp.map(e => (
                <span key={e} className="bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] px-2.5 py-1 rounded-[9.6px] text-[11px] text-[#5ed29c]">{e}</span>
              )) : <span className="text-[13px] opacity-78">None yet</span>}
            </div>
          </div>
        </section>

        {/* Controls & Table */}
        <section onMouseMove={handleSpotlight} className="spotlight-item bg-white/[0.04] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-20px_rgba(0,0,0,0.9)] rounded-[22.4px] overflow-hidden">
          <div className="p-5 flex flex-col sm:flex-row gap-4 justify-between items-center shadow-[inset_0_-1px_0_rgba(255,255,255,0.1)] bg-white/[0.02]">
            <div className="flex-1 w-full relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
              <input
                type="text"
                placeholder="Search name, org, or role..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] text-sm text-white focus:outline-none focus:shadow-[inset_0_0_0_1px_#5ed29c] placeholder:text-white/40"
              />
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={14} />
                <select
                  value={selectedExpertise}
                  onChange={e => setSelectedExpertise(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] appearance-none focus:outline-none focus:shadow-[inset_0_0_0_1px_#5ed29c] text-sm text-white"
                >
                  <option value="">All Expertise</option>
                  {allExpertiseOptions.map(e => <option key={e} value={e} className="bg-black">{e}</option>)}
                </select>
              </div>

              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as "newest" | "oldest" | "alphabetical")}
                className="py-2.5 px-4 rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] focus:outline-none focus:shadow-[inset_0_0_0_1px_#5ed29c] text-sm text-white"
              >
                <option value="newest" className="bg-black">Newest First</option>
                <option value="oldest" className="bg-black">Oldest First</option>
                <option value="alphabetical" className="bg-black">A-Z</option>
              </select>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedIds.size > 0 && (
            <div className="px-5 py-3 flex items-center justify-between bg-[#5ed29c]/5 shadow-[inset_0_-1px_0_rgba(94,210,156,0.2)]">
              <span className="text-sm font-medium text-[#5ed29c]">{selectedIds.size} selected</span>
              <div className="flex gap-3">
                <button onClick={() => exportData('csv')} className="press text-sm flex items-center gap-1.5 px-3 py-1.5 rounded-[9.6px] bg-[#5ed29c]/10 text-[#5ed29c] font-medium">
                  <Download size={14} /> CSV
                </button>
                <button onClick={() => exportData('xlsx')} className="press text-sm flex items-center gap-1.5 px-3 py-1.5 rounded-[9.6px] bg-[#5ed29c]/10 text-[#5ed29c] font-medium">
                  <Download size={14} /> Excel
                </button>
                <button onClick={deleteSelected} className="press text-sm flex items-center gap-1.5 px-3 py-1.5 rounded-[9.6px] ml-2 bg-white/[0.06] text-white/85 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] font-medium hover:bg-white/10 transition-colors">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="shadow-[inset_0_-1px_0_rgba(255,255,255,0.1)] font-display text-[11px] uppercase tracking-[0.2em] opacity-50">
                <tr>
                  <th className="p-5 w-12 font-medium">
                    <input
                      type="checkbox"
                      className="accent-[#5ed29c]"
                      checked={selectedIds.size === filteredConnections.length && filteredConnections.length > 0}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="p-5 font-medium">Profile</th>
                  <th className="p-5 font-medium">Role & Org</th>
                  <th className="p-5 font-medium">Contact</th>
                  <th className="p-5 font-medium">Expertise</th>
                  <th className="p-5 font-medium">Scanned Date</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {filteredConnections.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-white/40">
                      No connections found. Scan a TechPass to get started.
                    </td>
                  </tr>
                ) : (
                  filteredConnections.map(c => (
                    <tr key={c.techpassId} className={`group hover:bg-white/5 transition-colors shadow-[inset_0_-1px_0_rgba(255,255,255,0.06)] last:shadow-none ${selectedIds.has(c.techpassId) ? 'bg-[#5ed29c]/5' : 'bg-transparent'}`}>
                      <td className="p-5">
                        <input
                          type="checkbox"
                          className="accent-[#5ed29c]"
                          checked={selectedIds.has(c.techpassId)}
                          onChange={() => toggleSelect(c.techpassId)}
                        />
                      </td>
                      <td className="p-5">
                        <div className="flex items-center gap-4">
                          <div className="w-[42px] h-[42px] rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] flex items-center justify-center font-medium text-lg text-[#5ed29c]">
                            {c.name ? c.name[0].toUpperCase() : 'L'}
                          </div>
                          <div>
                            <p className="font-medium text-[16px] text-white tracking-tight">{c.name}</p>
                            <p className="text-white/40 text-xs mt-0.5 tracking-wider font-mono">{c.techpassId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-5">
                        <p className="font-medium text-white/85">{c.designation || '-'}</p>
                        <p className="text-white/40 text-[13px] mt-1 flex items-center gap-1.5">
                          {c.organization ? <><Building size={13} /> {c.organization}</> : '-'}
                        </p>
                      </td>
                      <td className="p-5">
                        <div className="flex items-center gap-2">
                          {c.whatsapp && (
                            <>
                              <a
                                href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="press grid place-items-center w-8 h-8 rounded-[9.6px] bg-[#25D366]/20 text-[#25D366] hover:bg-[#25D366]/30 transition-colors"
                                title="Open WhatsApp"
                              >
                                <MessageCircle size={14} />
                              </a>
                              <button
                                onClick={() => saveContact(c)}
                                className="press grid place-items-center w-8 h-8 rounded-[9.6px] bg-white/10 text-white hover:bg-white/20 transition-colors"
                                title="Save Contact"
                              >
                                <UserPlus size={14} />
                              </button>
                            </>
                          )}
                          {c.linkedin && (
                            <a href={c.linkedin} target="_blank" rel="noreferrer" className="press grid place-items-center w-8 h-8 rounded-[9.6px] bg-[#0a66c2]/20 text-[#0a66c2] hover:bg-[#0a66c2]/30 transition-colors" title="LinkedIn">
                              <FaLinkedin size={14} />
                            </a>
                          )}
                          {c.github && (
                            <a href={c.github} target="_blank" rel="noreferrer" className="press grid place-items-center w-8 h-8 rounded-[9.6px] bg-white/10 text-white hover:bg-white/20 transition-colors" title="GitHub">
                              <FaGithub size={14} />
                            </a>
                          )}
                          {c.instagram && (
                            <a href={c.instagram} target="_blank" rel="noreferrer" className="press grid place-items-center w-8 h-8 rounded-[9.6px] bg-[#e1306c]/20 text-[#e1306c] hover:bg-[#e1306c]/30 transition-colors" title="Instagram">
                              <FaInstagram size={14} />
                            </a>
                          )}
                          {c.email && (
                            <a href={`mailto:${c.email}`} className="press grid place-items-center w-8 h-8 rounded-[9.6px] bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 transition-colors" title="Email">
                              <Mail size={14} />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="p-5 max-w-[200px] truncate">
                        <div className="flex gap-1.5 flex-wrap">
                          {c.expertise.slice(0, 2).map(e => (
                            <span key={e} className="bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] px-2 py-1 rounded-[9.6px] text-[11px] text-white/80">{e}</span>
                          ))}
                          {c.expertise.length > 2 && (
                            <span className="bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] px-2 py-1 rounded-[9.6px] text-[11px] text-white/80">+{c.expertise.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="p-5 text-white/40 text-[13px]">
                        {c.scannedAt ? new Date(c.scannedAt).toLocaleDateString() : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-5 flex items-center justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] bg-white/5 text-white/40 text-[13px]">
            <span>Showing {filteredConnections.length} of {connections.length} total</span>

            <div className="flex gap-4">
              <button onMouseMove={handleSpotlight} onClick={() => window.location.reload()} className="spotlight-item spotlight-btn press grid place-items-center w-9 h-9 rounded-full bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] hover:bg-white/10 transition-colors text-white/60 hover:text-white" title="Refresh">
                <RefreshCw size={14} />
              </button>
              <button onMouseMove={handleSpotlight} onClick={() => { if(confirm("Clear ALL data? This cannot be undone.")) { setConnections([]); setSelectedIds(new Set()); } }} className="spotlight-item spotlight-btn press grid place-items-center w-9 h-9 rounded-full bg-red-500/10 shadow-[inset_0_0_0_1px_rgba(239,68,68,0.2)] hover:bg-red-500/20 transition-colors text-red-400" title="Clear All">
                <Trash2 size={14} />
              </button>
              <label onMouseMove={handleSpotlight} className="spotlight-item spotlight-btn cursor-pointer press grid place-items-center w-9 h-9 rounded-full bg-[#5ed29c]/10 shadow-[inset_0_0_0_1px_rgba(94,210,156,0.2)] hover:bg-[#5ed29c]/20 transition-colors text-[#5ed29c]" title="Import Data">
                <Upload size={14} />
                <input type="file" accept=".csv,.xlsx,.json" className="hidden" onChange={importData} />
              </label>
              <button
                onMouseMove={handleSpotlight}
                onClick={() => exportData('xlsx')}
                className="spotlight-item spotlight-btn press grid place-items-center w-9 h-9 rounded-full bg-[#5ed29c]/10 shadow-[inset_0_0_0_1px_rgba(94,210,156,0.2)] hover:bg-[#5ed29c]/20 transition-colors text-[#5ed29c]"
                title="Export All"
              >
                <Download size={14} />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Mobile FAB Scan Button */}
      <button
        onClick={() => setScannerOpen(true)}
        className="md:hidden fixed bottom-6 right-6 z-40 flex items-center justify-center w-14 h-14 rounded-full bg-[#5ed29c] text-[#0a0d0c] shadow-[0_4px_24px_rgba(94,210,156,0.3)] press"
        aria-label="Scan TechPass"
      >
        <Camera size={24} color="#0a0d0c" />
      </button>

      {/* Global Toast Notification */}
      {scanMessage && (
        <div className={`fixed top-8 right-1/2 translate-x-1/2 md:translate-x-0 md:right-8 z-[200] p-4 rounded-[16px] flex items-center gap-3 backdrop-blur-xl shadow-2xl rise ${scanMessage.type === 'success' ? 'bg-[#0f2119]/95 text-[#5ed29c] shadow-[inset_0_0_0_1px_rgba(94,210,156,0.3)]' : 'bg-[#290d0d]/95 text-red-400 shadow-[inset_0_0_0_1px_rgba(239,68,68,0.3)]'}`}>
          {scanMessage.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="text-[15px] font-medium tracking-tight whitespace-nowrap">{scanMessage.text}</span>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}