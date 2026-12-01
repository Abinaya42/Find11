import { useCallback, useEffect, useRef, useState } from 'react';

interface UseRoomExitGuardOptions {
  enabled: boolean;
  onConfirmExit: () => void;
}

/**
 * Prevents accidental exits from an active room or game (via Leave button or
 * browser/Android back button) by showing a single confirmation dialog.
 */
export function useRoomExitGuard({ enabled, onConfirmExit }: UseRoomExitGuardOptions) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const isConfirmOpenRef = useRef(false);
  const isExitingRef = useRef(false);
  const onConfirmExitRef = useRef(onConfirmExit);

  onConfirmExitRef.current = onConfirmExit;

  const setDialogOpen = useCallback((open: boolean) => {
    isConfirmOpenRef.current = open;
    setIsConfirmOpen(open);
  }, []);

  const pushGuardState = useCallback(() => {
    try {
      if (!window.history.state?.find11RoomGuard) {
        window.history.pushState(
          { ...(window.history.state || {}), find11RoomGuard: true },
          '',
          window.location.href
        );
      }
    } catch {
      // Ignore history restriction errors in sandboxed frames
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      if (isConfirmOpenRef.current) {
        setDialogOpen(false);
      }
      return;
    }

    isExitingRef.current = false;
    pushGuardState();

    const handlePopState = () => {
      if (isExitingRef.current || !enabled) return;
      // Keep the room route active on the history stack while confirming
      pushGuardState();
      if (!isConfirmOpenRef.current) {
        setDialogOpen(true);
      }
    };

    const handleBackButton = (e: Event) => {
      if (isExitingRef.current || !enabled) return;
      e.preventDefault?.();
      if (!isConfirmOpenRef.current) {
        setDialogOpen(true);
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('backbutton', handleBackButton);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('backbutton', handleBackButton);
    };
  }, [enabled, pushGuardState, setDialogOpen]);

  const requestExit = useCallback(() => {
    if (!enabled || isExitingRef.current) return;
    if (!isConfirmOpenRef.current) {
      setDialogOpen(true);
    }
  }, [enabled, setDialogOpen]);

  const handleStay = useCallback(() => {
    setDialogOpen(false);
  }, [setDialogOpen]);

  const handleConfirmExit = useCallback(() => {
    if (isExitingRef.current) return;
    isExitingRef.current = true;
    setDialogOpen(false);
    onConfirmExitRef.current();
  }, [setDialogOpen]);

  const allowProgrammaticNavigation = useCallback(() => {
    isExitingRef.current = true;
    setDialogOpen(false);
  }, [setDialogOpen]);

  return {
    isConfirmOpen,
    requestExit,
    handleStay,
    handleConfirmExit,
    allowProgrammaticNavigation,
  };
}
