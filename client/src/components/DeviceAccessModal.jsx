import React, { useState, useEffect } from 'react';
import { X, Smartphone, Wifi, QrCode, Copy, Check, ExternalLink, Globe, Laptop, HelpCircle, ShieldCheck, Zap } from 'lucide-react';
import QRCode from 'qrcode';
import { api } from '../services/api';

export default function DeviceAccessModal({ isOpen, onClose }) {
  const [networkInfo, setNetworkInfo] = useState(null);
  const [selectedMode, setSelectedMode] = useState('public'); // 'public' | 'lan'
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    setLoading(true);

    api.network.getInfo()
      .then((info) => {
        if (!active) return;
        setNetworkInfo(info);
        // Default to public mode if available, or lan
        const hasPublic = Boolean(info?.publicUrl);
        setSelectedMode(hasPublic ? 'public' : 'lan');
      })
      .catch((err) => {
        console.error('Failed to get network info:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  // Determine current active URL based on mode
  const currentOrigin = window.location.origin;
  const isHostedDomain = !currentOrigin.includes('localhost') && !currentOrigin.includes('127.0.0.1');

  const publicUrl = isHostedDomain ? currentOrigin : (networkInfo?.publicUrl || '');
  const lanUrl = networkInfo?.networkUrl || `http://${networkInfo?.primaryIp || 'localhost'}:${networkInfo?.port || 5000}`;

  const activeUrl = (selectedMode === 'public' && publicUrl) ? publicUrl : lanUrl;

  useEffect(() => {
    if (!activeUrl) return;
    let active = true;

    QRCode.toDataURL(activeUrl, {
      width: 260,
      margin: 2,
      color: {
        dark: '#1e1b4b',
        light: '#ffffff'
      }
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR code generation error:', err);
      });

    return () => {
      active = false;
    };
  }, [activeUrl]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-6 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-xl bg-white/20 text-white">
              <Globe size={18} />
            </span>
            <span className="text-[10px] font-extrabold tracking-wider uppercase bg-emerald-500/90 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
              Live Online
            </span>
          </div>

          <h3 className="text-lg font-extrabold text-white">
            Open on Any Phone or Device
          </h3>
          <p className="text-xs text-indigo-100 mt-1">
            Works directly on any phone without needing the same Wi-Fi network!
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Mode Switcher Tabs */}
          {publicUrl && (
            <div className="flex p-1 bg-slate-100 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setSelectedMode('public')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  selectedMode === 'public'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Globe size={14} className="text-emerald-500" />
                <span>🌍 Public Web (Any Network)</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedMode('lan')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  selectedMode === 'lan'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Wifi size={14} className="text-indigo-500" />
                <span>📶 Local Wi-Fi</span>
              </button>
            </div>
          )}

          {/* Highlight Badge */}
          {selectedMode === 'public' && publicUrl ? (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-2 rounded-xl text-xs flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
              <span><strong>No Wi-Fi Connection Needed:</strong> Opens on any mobile phone on 4G, 5G, or any Wi-Fi in the world!</span>
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3.5 py-2 rounded-xl text-xs flex items-center gap-2">
              <Wifi size={16} className="text-amber-600 shrink-0" />
              <span>For devices connected to your <strong>same Wi-Fi or Mobile Hotspot</strong>.</span>
            </div>
          )}

          {/* QR Code Card */}
          <div className="bg-gradient-to-b from-indigo-50/50 to-white p-5 rounded-2xl border border-indigo-100/80 flex flex-col items-center text-center shadow-xs">
            <div className="bg-white p-3 rounded-2xl shadow-md border border-slate-100 mb-3 relative">
              {loading || !qrDataUrl ? (
                <div className="w-52 h-52 flex items-center justify-center text-xs text-slate-400">
                  Generating Scan Code...
                </div>
              ) : (
                <img 
                  src={qrDataUrl} 
                  alt="QR Code for Mobile Access" 
                  className="w-52 h-52 object-contain rounded-xl"
                />
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-900 mb-1">
              <QrCode size={15} className="text-indigo-600" />
              <span>Scan with phone Camera or Google Lens</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Point your phone camera to open the website directly
            </p>
          </div>

          {/* URL Box & Copy */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
              <span>Direct Website Address:</span>
              <a 
                href={activeUrl}
                target="_blank" 
                rel="noreferrer"
                className="text-[11px] text-indigo-600 font-bold hover:underline flex items-center gap-1"
              >
                Open in new tab <ExternalLink size={12} />
              </a>
            </label>

            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 p-2 rounded-2xl focus-within:border-indigo-400 transition-colors">
              <Globe size={16} className="text-slate-400 shrink-0 ml-1.5" />
              <input
                type="text"
                readOnly
                value={activeUrl}
                className="w-full text-xs font-mono font-semibold text-indigo-950 bg-transparent border-none focus:outline-hidden select-all"
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                  copied 
                    ? 'bg-emerald-600 text-white shadow-xs' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                }`}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Quick Instructions */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-2">
            <span className="font-bold text-slate-800 block text-xs flex items-center gap-1.5">
              <Zap size={14} className="text-amber-500" /> How to open on any phone:
            </span>
            <div className="space-y-1.5 text-[11px] leading-relaxed">
              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                <span>Open your phone's browser (Chrome, Safari, Firefox) or camera.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                <span>Scan the QR code or type <span className="font-mono font-semibold text-indigo-700 break-all">{activeUrl}</span>.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0 text-[10px]">✓</span>
                <span>The website loads immediately, just like any standard public website!</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-[11px] text-slate-400">
            Works across 4G, 5G, Wi-Fi, Android & iOS
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
