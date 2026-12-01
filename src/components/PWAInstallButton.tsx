import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-300 bg-white text-stone-900 hover:bg-amber-50 hover:border-amber-400 hover:text-amber-950 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
      >
        <Download className="w-3.5 h-3.5 text-amber-700" />
        <span>Instalar app</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white border border-stone-200 p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-stone-500">
                  Aplicación web instalable (PWA)
                </p>
                <h3
                  id="pwa-install-title"
                  className="font-display text-lg font-bold text-stone-950 mt-0.5"
                >
                  Instalar SaxoLab Alto
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition-colors"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-sm text-stone-700">
                <p>Para instalar SaxoLab Alto en tu iPhone o iPad:</p>
                <ol className="list-decimal list-inside space-y-1.5 text-stone-800">
                  <li>
                    Pulsa el botón{' '}
                    <span className="inline-flex items-center gap-1 font-semibold">
                      Compartir <Share className="w-3.5 h-3.5 inline" />
                    </span>{' '}
                    en la barra de Safari.
                  </li>
                  <li>
                    Desplázate hacia abajo y selecciona{' '}
                    <strong>Añadir a pantalla de inicio</strong>.
                  </li>
                  <li>
                    Pulsa <strong>Añadir</strong> para usarla sin conexión como app nativa.
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm text-stone-700">
                <p>
                  SaxoLab Alto incluye caché offline para estudiar escalas y digitaciones sin internet.
                </p>
                <ul className="list-disc list-inside space-y-1.5 text-stone-800">
                  <li>
                    <strong>Tablet o móvil Android (Chrome):</strong> asegúrate de abrir la URL pública desplegada directamente en <strong>Google Chrome</strong> (no dentro de Gmail o del editor), toca el menú <strong>⋮</strong> y pulsa <strong>Instalar aplicación</strong>.
                  </li>
                  <li>
                    <strong>Ordenador (Chrome / Edge):</strong> pulsa el icono de instalación en la barra de direcciones o el menú <strong>Instalar SaxoLab Alto</strong>.
                  </li>
                  <li>
                    <strong>iPhone / iPad (Safari):</strong> pulsa <strong>Compartir</strong> y luego <strong>Añadir a pantalla de inicio</strong>.
                  </li>
                </ul>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 text-white hover:bg-stone-800 transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
