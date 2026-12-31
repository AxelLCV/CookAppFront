import { useEffect } from 'react';
import { App } from '@capacitor/app';

/**
 * The back button or gesture of Android closes an open panel first, then goes
 * back one screen, and leaves the app when there is nowhere left to go.
 */
export function useAndroidBackButton() {
  useEffect(() => {
    const listener = App.addListener('backButton', ({ canGoBack }) => {
      // The last one opened is on top of the others.
      const panel = [...document.querySelectorAll('dialog[open]')].at(-1);
      if (panel) panel.dispatchEvent(new Event('cancel', { cancelable: true }));
      else if (canGoBack) window.history.back();
      else App.exitApp();
    });
    return () => {
      listener.then((handle) => handle.remove());
    };
  }, []);
}
