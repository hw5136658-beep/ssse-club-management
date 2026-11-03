import React, { useState, useEffect } from 'react';
import { 
  Ticket, 
  Calendar, 
  MapPin, 
  Clock, 
  Building2, 
  QrCode, 
  Trash2, 
  Sparkles,
  Printer,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';

export default function MyPassesView({ currentUser, onViewTicket }) {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyRegistrations();
  }, []);

  const fetchMyRegistrations = async () => {
    setLoading(true);
    try {
      const data = await api.registrations.getMy();
      setRegistrations(data);
    } catch (err) {
      console.error('Failed to fetch registrations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRegistration = async (reg) => {
    if (window.confirm(`Are you sure you want to cancel your registration for "${reg.event_title}"? Your seat will be freed up for other students.`)) {
      try {
        await api.registrations.cancel(reg.id);
        setRegistrations(prev => prev.filter(r => r.id !== reg.id));
      } catch (err) {
        alert('Failed to cancel registration');
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-1">
            <CheckCircle2 size={13} /> Student Ticket Wallet
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Registered Event Passes
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Present these official digital tickets with QR codes at the campus venue entrance
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-xs">Loading your event passes...</div>
      ) : registrations.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
          <Ticket size={40} className="mx-auto text-slate-300 mb-3" />
          <h3 className="text-base font-bold text-slate-800 mb-1">No Active Passes</h3>
          <p className="text-xs text-slate-500 mb-4">
            You haven't registered for any campus events yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {registrations.map((reg) => (
            <div 
              key={reg.id}
              className="bg-white rounded-3xl border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Pass Header Stripe */}
                <div className="bg-gradient-to-r from-indigo-700 to-indigo-900 text-white p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-emerald-950 text-[10px] font-bold">
                      CONFIRMED PASS
                    </span>
                    <span className="text-[11px] text-indigo-200 truncate">
                      {reg.club_name}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-indigo-200 bg-white/10 px-2 py-0.5 rounded">
                    {reg.ticket_code}
                  </span>
                </div>

                {/* Pass Details */}
                <div className="p-5 space-y-4">
                  <h3 className="font-bold text-base text-slate-900 line-clamp-1">
                    {reg.event_title}
                  </h3>

                  <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Date</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                        <Calendar size={13} className="text-indigo-600" /> {reg.event_date}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Time</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                        <Clock size={13} className="text-indigo-600" /> {reg.start_time}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Venue</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin size={13} className="text-indigo-600 shrink-0" /> {reg.venue}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Registered Attendee</span>
                      <span className="font-bold text-slate-900">{reg.student_name} ({reg.roll_no})</span>
                    </div>
                    <div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        reg.attendance_status === 'attended'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {reg.attendance_status === 'attended' ? '✓ Attended' : 'Admit Pass'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pass Actions */}
              <div className="p-5 pt-0">
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    onClick={() => onViewTicket(reg)}
                    className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                  >
                    <QrCode size={15} /> Show QR Code Pass
                  </button>
                  <button
                    onClick={() => handleCancelRegistration(reg)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Cancel Registration"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
