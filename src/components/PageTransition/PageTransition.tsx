import { useCallback, useEffect, useRef, useState } from 'react';
import './PageTransition.css';

export type TransitionTier = 'shape' | 'fade' | 'none';
export type TransitionPhase = 'idle' | 'entering' | 'covered' | 'exiting';

export interface TransitionController {
  run: (commit: () => void) => void;
  cancel: () => void;
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
  };
}

const SHAPE_ENTER_MS = 190;
const SHAPE_SETTLE_MS = 40;
const SHAPE_EXIT_MS = 250;

const FADE_ENTER_MS = 110;
const FADE_SETTLE_MS = 30;
const FADE_EXIT_MS = 150;

const WATCHDOG_MS = 750;

export function getTransitionTier(): TransitionTier {
  if (typeof window === 'undefined') return 'none';
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return 'none';
  }
  const nav = navigator as NavigatorWithHints;
  if (
    (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) ||
    nav.connection?.saveData === true
  ) {
    return 'fade';
  }
  return 'shape';
}

interface PageTransitionProps {
  onRegister: (controller: TransitionController | null) => void;
}

export function PageTransition({ onRegister }: PageTransitionProps) {
  const [phase, setPhase] = useState<TransitionPhase>('idle');
  const [tier, setTier] = useState<TransitionTier>(() => getTransitionTier());
  const [runId, setRunId] = useState(0);

  const timersRef = useRef<number[]>([]);
  const pendingCommitRef = useRef<(() => void) | null>(null);
  const phaseRef = useRef<TransitionPhase>('idle');

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const updatePhase = useCallback((next: TransitionPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const flushCommit = useCallback(() => {
    const fn = pendingCommitRef.current;
    if (fn) {
      pendingCommitRef.current = null;
      fn();
    }
  }, []);

  const cancel = useCallback(() => {
    clearTimers();
    pendingCommitRef.current = null;
    updatePhase('idle');
  }, [clearTimers, updatePhase]);

  const schedule = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(fn, delayMs);
    timersRef.current.push(id);
  }, []);

  const run = useCallback(
    (commit: () => void) => {
      const activeTier = getTransitionTier();
      setTier(activeTier);

      if (activeTier === 'none') {
        cancel();
        commit();
        return;
      }

      const enterMs = activeTier === 'shape' ? SHAPE_ENTER_MS : FADE_ENTER_MS;
      const settleMs = activeTier === 'shape' ? SHAPE_SETTLE_MS : FADE_SETTLE_MS;
      const exitMs = activeTier === 'shape' ? SHAPE_EXIT_MS : FADE_EXIT_MS;

      const wasCovered = phaseRef.current === 'covered';
      clearTimers();
      pendingCommitRef.current = commit;

      // Hard watchdog guarantees the user can never remain trapped behind the overlay.
      schedule(() => {
        clearTimers();
        flushCommit();
        updatePhase('idle');
      }, WATCHDOG_MS);

      if (wasCovered) {
        flushCommit();
        schedule(() => {
          updatePhase('exiting');
        }, settleMs);
        schedule(() => {
          clearTimers();
          updatePhase('idle');
        }, settleMs + exitMs);
        return;
      }

      setRunId((prev) => prev + 1);
      updatePhase('entering');

      schedule(() => {
        updatePhase('covered');
        flushCommit();
      }, enterMs);

      schedule(() => {
        updatePhase('exiting');
      }, enterMs + settleMs);

      schedule(() => {
        clearTimers();
        updatePhase('idle');
      }, enterMs + settleMs + exitMs);
    },
    [cancel, clearTimers, flushCommit, schedule, updatePhase],
  );

  useEffect(() => {
    onRegister({ run, cancel });
    return () => {
      onRegister(null);
      clearTimers();
      pendingCommitRef.current = null;
    };
  }, [cancel, clearTimers, onRegister, run]);

  return (
    <div
      className="pt-overlay"
      aria-hidden="true"
      data-transition-phase={phase}
      data-transition-tier={tier}
    >
      {phase !== 'idle' && tier === 'shape' && (
        <div key={`shape-${runId}`}>
          <div className="pt-ribbon pt-ribbon--accent" />
          <div className="pt-ribbon pt-ribbon--veil" />
        </div>
      )}
      {phase !== 'idle' && tier === 'fade' && (
        <div key={`fade-${runId}`} className="pt-fade-veil" />
      )}
    </div>
  );
}
