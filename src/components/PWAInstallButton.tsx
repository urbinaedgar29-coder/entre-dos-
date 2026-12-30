import { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'default' | 'subtle' | 'panel';
}

export function PWAInstallButton({ variant = 'default' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'panel') {
      return (
        <p className="text-xs text-[#48695B] font-medium">
          La app ya está instalada en este dispositivo.
        </p>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const showButton = isInstallable || isIOS || variant === 'panel';
  if (!showButton) return null;

  const buttonClasses =
    variant === 'subtle'
      ? 'inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#EFECE6] text-[#1F2925] text-sm font-medium hover:bg-[#E5E0D7] transition-colors whitespace-nowrap cursor-pointer'
      : variant === 'panel'
        ? 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#E8EFEA] text-[#355245] text-sm font-medium hover:bg-[#DCE6DF] transition-colors whitespace-nowrap cursor-pointer'
        : 'inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#E2DFD7] bg-white text-[#1F2925] text-sm font-medium hover:bg-[#EFECE6] transition-colors whitespace-nowrap cursor-pointer';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClasses}>
        {isIOS ? <Smartphone className="w-4 h-4" /> : <Download className="w-4 h-4" />}
        <span>{isInstallable ? 'Instalar app' : 'Agregar al celular'}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2925]/45 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-sm bg-white border border-[#E2DFD7] rounded-2xl p-6 space-y-4">
            <h3
              id="install-guide-title"
              className="font-display text-xl font-normal text-[#1F2925]"
            >
              {isIOS ? 'Instalar en iPhone o iPad' : 'Agregar Entre Dos al inicio'}
            </h3>
            {isIOS ? (
              <ol className="text-sm text-[#5A6660] space-y-2 leading-relaxed list-decimal list-inside">
                <li>
                  Toca el botón <strong className="text-[#1F2925]">Compartir</strong> en la barra
                  de Safari.
                </li>
                <li>
                  Desliza hacia abajo y elige{' '}
                  <strong className="text-[#1F2925]">Agregar a pantalla de inicio</strong>.
                </li>
                <li>Confirma con <strong className="text-[#1F2925]">Agregar</strong>.</li>
              </ol>
            ) : (
              <ol className="text-sm text-[#5A6660] space-y-2 leading-relaxed list-decimal list-inside">
                <li>
                  Abre el menú de tu navegador (<strong className="text-[#1F2925]">⋮</strong> en
                  Chrome).
                </li>
                <li>
                  Toca <strong className="text-[#1F2925]">Instalar aplicación</strong> o{' '}
                  <strong className="text-[#1F2925]">Agregar a la pantalla principal</strong>.
                </li>
                <li>Se abrirá en pantalla completa con su propio ícono.</li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-4 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7A5A2B] text-white text-xs font-medium shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Sin conexión · Mostrando datos guardados</span>
    </div>
  );
}
