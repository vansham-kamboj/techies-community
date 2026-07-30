"use client";

import { Printer } from "lucide-react";

interface CertificateClientProps {
  studentName: string;
  eventTitle: string;
  eventDate: string;
  techpassId: string;
  attendanceId: string;
}

export function CertificateClient({ studentName, eventTitle, eventDate, techpassId, attendanceId }: CertificateClientProps) {
  
  return (
    <>
      <div className="mb-8 flex justify-end print:hidden">
        <button 
          onClick={() => window.print()}
          className="press flex items-center gap-2 bg-[#5ed29c] text-black px-6 py-3 rounded-[16px] font-semibold hover:bg-[#4fd6b0] transition-colors"
        >
          <Printer size={18} /> Print / Save PDF
        </button>
      </div>

      <div className="relative w-full aspect-[1.414/1] md:aspect-[1.414/1] bg-white text-black p-8 md:p-16 rounded-[24px] print:rounded-none overflow-hidden shadow-2xl print:shadow-none border border-white/20 print:border-none print:w-[297mm] print:h-[210mm] print:absolute print:top-0 print:left-0 print:m-0 print:p-20">
        
        {/* Background Patterns */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "20px 20px" }}></div>
        </div>
        
        {/* Corner Accents */}
        <div className="absolute top-8 left-8 w-16 h-16 border-t-4 border-l-4 border-[#5ed29c]"></div>
        <div className="absolute top-8 right-8 w-16 h-16 border-t-4 border-r-4 border-[#5ed29c]"></div>
        <div className="absolute bottom-8 left-8 w-16 h-16 border-b-4 border-l-4 border-[#5ed29c]"></div>
        <div className="absolute bottom-8 right-8 w-16 h-16 border-b-4 border-r-4 border-[#5ed29c]"></div>

        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center">
          
          <div className="mb-8">
            <h2 className="text-[#5ed29c] font-bold tracking-widest uppercase text-sm md:text-base">Techies Community</h2>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-4 tracking-tight" style={{ fontFamily: "serif" }}>
            Certificate of Attendance
          </h1>
          
          <p className="text-gray-500 text-lg md:text-xl mb-8 uppercase tracking-widest">
            This is to certify that
          </p>

          <h2 className="text-3xl md:text-5xl font-bold text-[#5ed29c] mb-8 border-b-2 border-gray-200 pb-2 inline-block px-8">
            {studentName}
          </h2>

          <p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
            has successfully attended and actively participated in the event <br/>
            <span className="font-bold text-gray-900">{eventTitle}</span> <br/>
            held on <span className="font-semibold">{eventDate}</span>.
          </p>

          <div className="mt-auto w-full flex justify-between items-end pt-8">
            <div className="text-left">
              <div className="w-32 md:w-40 border-b-2 border-gray-400 mb-2"></div>
              <p className="text-gray-500 font-semibold text-sm">Authorized Signature</p>
            </div>
            
            <div className="text-right text-xs md:text-sm text-gray-400 font-mono">
              <p>TechPass ID: {techpassId}</p>
              <p>Verify: {attendanceId.split('-')[0].toUpperCase()}</p>
            </div>
          </div>

        </div>
      </div>
      
      {/* Print Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page {
            size: A4 landscape;
            margin: 0;
          }
          body {
            background-color: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}} />
    </>
  );
}
