import { useCallback, useRef, useState } from 'react';
import { generateStudySet, ApiError } from '../services/api';

const SLOW_RESPONSE_MS = 6000;

export function useGenerate() {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [studySet, setStudySet] = useState(null);
  const [error, setError] = useState(null);
  const [isSlow, setIsSlow] = useState(false);

  const controllerRef = useRef(null);
  const lastTextRef = useRef('');
  const slowTimerRef = useRef(null);

  const run = useCallback(async (text) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    lastTextRef.current = text;

    setStatus('loading');
    setError(null);
    setIsSlow(false);

    slowTimerRef.current = setTimeout(() => setIsSlow(true), SLOW_RESPONSE_MS);

    try {
      const data = await generateStudySet(text, { signal: controller.signal });
      if (controller.signal.aborted) return;
      setStudySet(data);
      setStatus('success');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'ABORTED') return;
      setError(err instanceof ApiError ? err : new ApiError('SERVER_ERROR', 'Unexpected error.'));
      setStatus('error');
    } finally {
      clearTimeout(slowTimerRef.current);
      setIsSlow(false);
    }
  }, []);

  const retry = useCallback(() => {
    if (lastTextRef.current) run(lastTextRef.current);
  }, [run]);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    setStatus('idle');
    setError(null);
  }, []);

  return { status, studySet, error, isSlow, run, retry, reset };
}
