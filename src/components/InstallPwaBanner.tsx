import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallPwaBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone || sessionStorage.getItem('fitai_install_dismissed') === '1') {
      setDismissed(true);
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(iosDevice);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (dismissed || (!deferredPrompt && !isIos)) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDismissed(true);
      }
      setDeferredPrompt(null);
    } else if (isIos) {
      setShowIosGuide((prev) => !prev);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem('fitai_install_dismissed', '1');
  };

  return (
    <div className="mb-3 bg-white rounded-3xl p-3.5 border border-[#FDE8ED] shadow-[0_6px_20px_rgba(240,82,115,0.08)]">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo size="sm" />
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold text-gray-900 truncate">
              Uygulamayı Telefona İndir
            </div>
            <div className="text-[10px] text-gray-500 truncate">
              App Store gerekmeden ana ekrana kur
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleInstallClick}
            className="px-3 py-1.5 rounded-full bg-[#F05273] hover:bg-[#e04163] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>{isIos ? 'Nasıl?' : 'Yükle'}</span>
          </button>
          <button
            onClick={handleDismiss}
            className="w-7 h-7 rounded-full bg-gray-100 text-gray-400 hover:text-gray-600 flex items-center justify-center cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showIosGuide && isIos && (
        <div className="mt-2.5 pt-2.5 border-t border-gray-100 text-[11px] text-gray-600 flex items-center gap-2">
          <Share className="w-4 h-4 text-[#F05273] shrink-0" />
          <span>
            Safari alt menüsünden <strong>Paylaş</strong> simgesine dokun ve{' '}
            <strong>"Ana Ekrana Ekle"</strong> seçeneğini seç.
          </span>
        </div>
      )}
    </div>
  );
};
