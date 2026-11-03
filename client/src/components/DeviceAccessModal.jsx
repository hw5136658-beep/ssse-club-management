import React, { useState, useEffect } from 'react';
import { X, QrCode, Copy, Check, ExternalLink, Globe, Sparkles } from 'lucide-react';
import QRCode from 'qrcode';
import { api } from '../services/api';

export default function DeviceAccessModal({ isOpen, onClose }) {
  const [targetUrl, setTargetUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    setLoading(true);

    const origin = window.location.origin;
    const isPublicHost = !origin.includes('localhost') && !origin.includes('127.0.0.1');

    // If running on a public host (e.g. Render, custom domain), use the live origin directly!
    if (isPublicHost) {
      setTargetUrl(origin);
      QRCode.toDataURL(origin, {
        width: 280,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      }).then((url) => {
        if (active) setQrDataUrl(url);
      }).catch(console.error);

      setLoading(false);
      return;
    }

    // If running locally, check if there's a tunnel or local network IP
    api.network.getInfo()
      .then(async (info) => {
        if (!active) return;
        const resolved = info?.publicUrl || info?.networkUrl || origin;
        setTargetUrl(resolved);

        const url = await QRCode.toDataURL(resolved, {
          width: 280,
          margin: 2,
          color: {
            dark: '#0f172a',
            light: '#ffffff'
          }
        });
        if (active) setQrDataUrl(url);
      })
      .catch(async () => {
        if (!active) return;
        setTargetUrl(origin);
        const url = await QRCode.toDataURL(origin, {
          width: 280,
          margin: 2,
          color: {
            dark: '#0f172a',
            light: '#ffffff'
          }
        });
        if (active) setQrDataUrl(url);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (!targetUrl) return;
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden text-center flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Posh Header */}
        <div className="bg-gradient-to-b from-slate-900 to-indigo-950 text-white pt-6 pb-5 px-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-indigo-200 mb-2">
            <Sparkles size={12} className="text-amber-300" />
            <span>Mobile & Share Access</span>
          </div>

          <h3 className="text-lg font-bold tracking-tight text-white">
            Scan to Open
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            Open CampusPulse instantly on any phone or tablet
          </p>
        </div>

        {/* Clean Posh Body */}
        <div className="p-6 flex flex-col items-center">
          {/* QR Code Container */}
          <div className="p-3 bg-white rounded-2xl shadow-lg shadow-indigo-950/5 border border-slate-100 mb-4 transition-transform hover:scale-102">
            {loading || !qrDataUrl ? (
              <div className="w-52 h-52 flex items-center justify-center text-xs text-slate-400 font-medium">
                Generating QR code...
              </div>
            ) : (
              <img 
                src={qrDataUrl} 
                alt="QR Code" 
                className="w-52 h-52 object-contain rounded-xl"
              />
            )}
          </div>

          <p className="text-xs font-medium text-slate-500 mb-5 flex items-center gap-1.5">
            <QrCode size={14} className="text-indigo-600" />
            <span>Point your phone camera to scan</span>
          </p>

          {/* Minimalist Link Box */}
          <div className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl p-1.5 flex items-center gap-2 mb-4 focus-within:border-indigo-400 focus-within:bg-white transition-all">
            <div className="pl-2.5 text-slate-400">
              <Globe size={15} />
            </div>
            <input
              type="text"
              readOnly
              value={targetUrl}
              className="w-full text-xs font-mono text-slate-800 bg-transparent border-none focus:outline-hidden select-all"
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 ${
                copied 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
              }`}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Direct Open Link */}
          {targetUrl && (
            <a
              href={targetUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 hover:underline mb-1"
            >
              <span>Open in new tab</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <span className="text-[11px]">Sri Siddhartha School of Engineering</span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
