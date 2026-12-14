import { useEffect, useRef } from 'react';
import { f7 } from 'framework7-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

/** Tells the user a new version is ready; they choose when to reload. */
export function UpdatePrompt() {
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW();
  const shown = useRef(false);

  useEffect(() => {
    if (!needRefresh || shown.current) return;
    shown.current = true;
    f7.toast
      .create({
        text: 'New version ready',
        closeButton: true,
        closeButtonText: 'Reload',
        on: { closeButtonClick: () => void updateServiceWorker(true) },
      })
      .open();
  }, [needRefresh, updateServiceWorker]);

  return null;
}
