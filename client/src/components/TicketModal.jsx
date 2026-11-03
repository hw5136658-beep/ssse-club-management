import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { X, Calendar, MapPin, Clock, User, CheckCircle2, Printer, Sparkles, Building2 } from 'lucide-react';

export default function TicketModal({ ticket, onClose }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (ticket && canvasRef.current) {
      QRCode.toCanvas(
        canvasRef.current,
        JSON.stringify({
          ticket_code: ticket.ticket_code,
          event_id: ticket.event_id,
          student: ticket.student_name,
          roll_no: ticket.roll_no
        }),
        {
          width: 140,
          margin: 1,
          color: {
            dark: '#1e1b4b',
            light: '#ffffff'
          }
        },
        (error) => {
          if (error) console.error('QR Code render error:', error);
        }
      );
    }
  }, [ticket]);

  if (!ticket) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pass Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800 text-white p-5 sm:p-6 relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X size={18} />
          </button>
          
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-white p-1 shadow-sm flex items-center justify-center shrink-0">
                <img src="/college-logo.png" alt="Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <span className="text-white font-bold text-xs block tracking-tight">
                  SRI SIDDHARTHA SCHOOL OF ENGINEERING
                </span>
                <span className="text-indigo-200 text-[10px]">Official Campus Event E-Pass</span>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 text-[10px] font-extrabold tracking-wide flex items-center gap-1 shrink-0">
              <CheckCircle2 size={12} /> CONFIRMED
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white mb-1">
            {ticket.event_title || ticket.title}
          </h3>
          <p className="text-indigo-200 text-xs flex items-center gap-1.5">
            <Building2 size={13} /> Organized by {ticket.club_name || 'College Club'}
          </p>
        </div>

        {/* Perforated Divider */}
        <div className="relative h-6 bg-slate-100 flex items-center justify-between px-[-12px] shrink-0">
          <div className="w-5 h-5 rounded-full bg-slate-900/70 -ml-2.5"></div>
          <div className="flex-1 border-t-2 border-dashed border-slate-300 mx-2"></div>
          <div className="w-5 h-5 rounded-full bg-slate-900/70 -mr-2.5"></div>
        </div>

        {/* Pass Body */}
        <div className="p-5 sm:p-6 bg-white space-y-5 overflow-y-auto">
          {/* Key Event Details Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-100">
            <div>
              <span className="text-slate-400 font-medium block mb-1 flex items-center gap-1">
                <Calendar size={13} className="text-indigo-600" /> DATE
              </span>
              <span className="font-bold text-slate-800 text-xs sm:text-sm">{ticket.event_date}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block mb-1 flex items-center gap-1">
                <Clock size={13} className="text-indigo-600" /> TIME
              </span>
              <span className="font-bold text-slate-800 text-xs sm:text-sm">{ticket.start_time}</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-400 font-medium block mb-1 flex items-center gap-1">
                <MapPin size={13} className="text-indigo-600" /> VENUE
              </span>
              <span className="font-bold text-slate-800 text-xs sm:text-sm">{ticket.venue}</span>
            </div>
          </div>

          {/* Attendee Info & QR Code */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 pt-1">
            <div className="space-y-2 w-full sm:w-auto text-left">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">Attendee Name</span>
                <span className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-1.5">
                  <User size={15} className="text-slate-500" /> {ticket.student_name}
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">Roll Number</span>
                  <span className="font-semibold text-slate-700">{ticket.roll_no || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">Department</span>
                  <span className="font-semibold text-slate-700">{ticket.department || 'N/A'}</span>
                </div>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">Ticket Code</span>
                <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-xs border border-indigo-200 inline-block">
                  {ticket.ticket_code}
                </span>
              </div>
            </div>

            {/* QR Code Canvas */}
            <div className="flex flex-col items-center bg-slate-50 p-2.5 rounded-2xl border border-slate-200 shadow-xs shrink-0">
              <canvas ref={canvasRef} className="rounded-lg max-w-[130px] max-h-[130px]" />
              <span className="text-[10px] text-slate-400 font-semibold mt-1">Scan at Entrance</span>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => window.print()}
              className="flex-1 py-2.5 px-3 sm:px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
            >
              <Printer size={15} /> Print / Save E-Pass
            </button>
            <button
              onClick={onClose}
              className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
