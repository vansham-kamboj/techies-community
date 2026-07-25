"use client";

import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { Html5QrcodeScanner, Html5QrcodeScanType, Html5Qrcode } from "html5-qrcode";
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
  ScanLine
} from "lucide-react";

interface TechPassData {
  techpassId: string;
  name: string;
  designation: string;
  organization: string;
  expertise: string[];
  instagram: string;
  linkedin: string;
  github: string;
  whatsapp: string;
  email: string;
  createdAt: string;
  scannedAt?: string;
}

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
    const saved = localStorage.getItem("techies_connections");
    if (saved) {
      try {
        setConnections(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse connections");
      }
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem("techies_connections", JSON.stringify(connections));
    }
  }, [connections, isClient]);

  const addConnection = (data: TechPassData) => {
    setConnections(prev => {
      if (prev.some(c => c.techpassId === data.techpassId)) {
        return prev;
      }
      return [{ ...data, scannedAt: new Date().toISOString() }, ...prev];
    });
  };

  const handleScanSuccess = React.useCallback((decodedText: string) => {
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

      const data = JSON.parse(decodedText) as TechPassData;
      if (data.techpassId) {
        addConnection(data);
        setScanMessage({ type: 'success', text: `Scanned ${data.name || 'contact'} successfully!` });
      } else {
        throw new Error("Invalid format");
      }
    } catch (e) {
      setScanMessage({ type: 'error', text: "Invalid QR Code detected." });
    }
  }, []);

  useEffect(() => {
    if (!scannerOpen) return;

    // Slight delay to allow DOM element to render
    const timer = setTimeout(() => {
      const scanner = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 10, qrbox: { width: 250, height: 250 }, supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA] },
        false
      );

      scanner.render((text) => {
        handleScanSuccess(text);
        // We do not stop scanner automatically to allow bulk scanning
      }, () => {
        // ignore errors during scanning stream
      });

      return () => {
        scanner.clear().catch(e => console.error(e));
      };
    }, 100);

    return () => clearTimeout(timer);
  }, [scannerOpen, handleScanSuccess]);

  // Handle Image Upload Scanning
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const html5QrCode = new Html5Qrcode("qr-reader-hidden");
      try {
        const decodedText = await html5QrCode.scanFile(file, true);
        handleScanSuccess(decodedText);
      } catch (err) {
        setScanMessage({ type: 'error', text: "Could not read QR code from image." });
      }
    }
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
      const data = XLSX.utils.sheet_to_json(worksheet) as Record<string, unknown>[];

      let added = 0;
      data.forEach(row => {
        const techpassId = row.techpassId as string | undefined;
        if (techpassId && !connections.some(c => c.techpassId === techpassId)) {
          addConnection({
            ...(row as unknown as TechPassData),
            expertise: row.expertise ? (typeof row.expertise === 'string' ? row.expertise.split(',').map((s: string) => s.trim()) : row.expertise as string[]) : []
          });
          added++;
        }
      });
      setScanMessage({ type: 'success', text: `Imported ${added} new connections.` });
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

  if (!isClient) return <div className="p-8 text-center bg-[#000000] text-white min-h-screen">Loading Connections Hub...</div>;

  return (
    <div className="min-h-screen bg-[#000000] text-white">
      <SiteHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-20 pt-[120px]">
        {/* Title row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-medium flex items-center gap-2 tracking-tight">
              <Users className="text-[#5ed29c]" /> Connections Hub
            </h1>
            <p className="font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mt-1">Your offline networking CRM</p>
          </div>
          <div className="hidden md:flex gap-4">
            <button
              onClick={() => setScannerOpen(true)}
              className="press flex items-center rounded-[12.8px] bg-white py-1.5 pl-4 pr-1.5 gap-2.5 text-black"
            >
              <span className="text-sm font-medium">Scan TechPass</span>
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
                  <h2 className="text-[15px] font-medium text-white tracking-tight leading-none">Scan TechPass</h2>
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
                className="press w-full flex items-center justify-center rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] px-4 py-2.5 gap-2 text-white/80 hover:text-white transition-colors mt-4"
              >
                <ImageUp size={15} />
                <span className="text-sm font-medium">Upload QR image instead</span>
              </button>

              {scanMessage && (
                <div className={`mt-4 p-3.5 rounded-[12.8px] flex items-center gap-2 ${scanMessage.type === 'success' ? 'bg-[#5ed29c]/10 text-[#5ed29c] shadow-[inset_0_0_0_1px_rgba(94,210,156,0.2)]' : 'bg-white/[0.06] text-white/85 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)]'}`}>
                  {scanMessage.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  <span className="text-sm font-medium">{scanMessage.text}</span>
                </div>
              )}

              <p className="flex items-center gap-1.5 justify-center mt-4 text-white/30 text-[12px]">
                <ScanLine size={12} /> Scans stay open — keep going to add multiple contacts
              </p>
            </div>
          </div>
        </div>
        <div id="qr-reader-hidden" className="hidden"></div>

        {/* Dashboard Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rise bg-white/[0.04] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-20px_rgba(0,0,0,0.9)] p-5 rounded-[16px]">
            <p className="flex items-center gap-2 mb-2 font-display text-[11px] uppercase tracking-[0.2em] opacity-50"><Users size={12} /> Total</p>
            <p className="text-3xl font-medium mt-1 text-white">{stats.total}</p>
          </div>
          <div className="rise bg-white/[0.04] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-20px_rgba(0,0,0,0.9)] p-5 rounded-[16px]" style={{ ['--rise-delay' as string]: '40ms' }}>
            <p className="flex items-center gap-2 mb-2 font-display text-[11px] uppercase tracking-[0.2em] opacity-50"><Building size={12} /> Orgs</p>
            <p className="text-3xl font-medium mt-1 text-white">{stats.uniqueOrgs}</p>
          </div>
          <div className="rise bg-white/[0.04] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-20px_rgba(0,0,0,0.9)] p-5 rounded-[16px]" style={{ ['--rise-delay' as string]: '80ms' }}>
            <p className="flex items-center gap-2 mb-2 font-display text-[11px] uppercase tracking-[0.2em] opacity-50"><Camera size={12} /> Scans Today</p>
            <p className="text-3xl font-medium mt-1 text-[#5ed29c]">{stats.scansToday}</p>
          </div>
          <div className="rise bg-white/[0.04] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-20px_rgba(0,0,0,0.9)] p-5 rounded-[16px]" style={{ ['--rise-delay' as string]: '120ms' }}>
            <p className="flex items-center gap-2 mb-2 font-display text-[11px] uppercase tracking-[0.2em] opacity-50"><Briefcase size={12} /> Top Skills</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              {stats.commonExp.length > 0 ? stats.commonExp.map(e => (
                <span key={e} className="bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] px-2.5 py-1 rounded-[9.6px] text-[11px] text-[#5ed29c]">{e}</span>
              )) : <span className="text-[13px] opacity-78">None yet</span>}
            </div>
          </div>
        </section>

        {/* Controls & Table */}
        <section className="bg-white/[0.04] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-20px_rgba(0,0,0,0.9)] rounded-[22.4px] overflow-hidden">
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
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(c.whatsapp);
                                alert("Copied WhatsApp number!");
                              }}
                              className="press grid place-items-center w-8 h-8 rounded-[9.6px] bg-[#5ed29c]/10 text-[#5ed29c]"
                              title="Copy WhatsApp"
                            >
                              <Copy size={14} />
                            </button>
                          )}
                          {c.linkedin && (
                            <a href={c.linkedin} target="_blank" rel="noreferrer" className="press grid place-items-center w-8 h-8 rounded-[9.6px] bg-white/5 hover:bg-white/10 text-white transition-colors" title="LinkedIn">
                              <ExternalLink size={14} />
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

            <div className="flex gap-5">
              <label className="cursor-pointer flex items-center gap-1.5 press hover:text-white transition-colors text-[#5ed29c] font-medium">
                <Upload size={14} /> Import Data
                <input type="file" accept=".csv,.xlsx" className="hidden" onChange={importData} />
              </label>

              <button
                onClick={() => exportData('xlsx')}
                className="flex items-center gap-1.5 press hover:text-white transition-colors text-[#5ed29c] font-medium"
              >
                <Download size={14} /> Export All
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

      <SiteFooter />
    </div>
  );
}