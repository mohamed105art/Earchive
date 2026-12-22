import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioChunk } from '../types/archive';

export interface ArabicTtsController {
  supported: boolean;
  chunks: AudioChunk[];
  currentIndex: number;
  isPlaying: boolean;
  isPaused: boolean;
  rate: number;
  pitch: number;
  voices: SpeechSynthesisVoice[];
  selectedVoiceUri: string;
  startQueue: (queue: AudioChunk[], startAt?: number) => void;
  togglePlayPause: () => void;
  nextChunk: () => void;
  prevChunk: () => void;
  stop: () => void;
  setRate: (rate: number) => void;
  setPitch: (pitch: number) => void;
  setSelectedVoiceUri: (uri: string) => void;
}

export function useArabicTts(onNotify?: (msg: string) => void): ArabicTtsController {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [chunks, setChunks] = useState<AudioChunk[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRateState] = useState(1.0);
  const [pitch, setPitchState] = useState(1.0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState('');

  const chunksRef = useRef<AudioChunk[]>([]);
  const indexRef = useRef(0);
  const rateRef = useRef(rate);
  const pitchRef = useRef(pitch);
  const voiceUriRef = useRef(selectedVoiceUri);
  const activeDomIdRef = useRef<string | null>(null);
  const cancelledRef = useRef(false);

  rateRef.current = rate;
  pitchRef.current = pitch;
  voiceUriRef.current = selectedVoiceUri;

  const clearHighlight = useCallback(() => {
    if (activeDomIdRef.current) {
      const prevEl = document.getElementById(activeDomIdRef.current);
      if (prevEl) prevEl.classList.remove('tts-speaking');
      activeDomIdRef.current = null;
    }
  }, []);

  const highlightDom = useCallback(
    (domId?: string) => {
      clearHighlight();
      if (!domId) return;
      const el = document.getElementById(domId);
      if (el) {
        el.classList.add('tts-speaking');
        activeDomIdRef.current = domId;
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },
    [clearHighlight],
  );

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      const all = window.speechSynthesis.getVoices();
      const arabic = all.filter((v) => v.lang.toLowerCase().startsWith('ar'));
      const list = arabic.length > 0 ? arabic : all;
      setVoices(list);
      if (!voiceUriRef.current && list.length > 0) {
        const preferred =
          list.find((v) => /ar-MA/i.test(v.lang)) ??
          list.find((v) => /Natural|Neural|Google|Microsoft/i.test(v.name) && /ar/i.test(v.lang)) ??
          list[0];
        if (preferred) {
          setSelectedVoiceUri(preferred.voiceURI);
        }
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [supported]);

  const speakAt = useCallback(
    (idx: number) => {
      if (!supported) return;
      const queue = chunksRef.current;
      if (idx < 0 || idx >= queue.length) {
        clearHighlight();
        setIsPlaying(false);
        setIsPaused(false);
        return;
      }

      cancelledRef.current = true;
      window.speechSynthesis.cancel();
      cancelledRef.current = false;

      const chunk = queue[idx];
      indexRef.current = idx;
      setCurrentIndex(idx);
      setIsPlaying(true);
      setIsPaused(false);
      highlightDom(chunk.domId);

      const utter = new SpeechSynthesisUtterance(chunk.text);
      utter.lang = 'ar-MA';
      utter.rate = rateRef.current;
      utter.pitch = pitchRef.current;

      const available = window.speechSynthesis.getVoices();
      const chosen = available.find((v) => v.voiceURI === voiceUriRef.current);
      if (chosen) {
        utter.voice = chosen;
        utter.lang = chosen.lang;
      }

      utter.onend = () => {
        if (cancelledRef.current) return;
        const nextIdx = indexRef.current + 1;
        if (nextIdx < chunksRef.current.length) {
          speakAt(nextIdx);
        } else {
          clearHighlight();
          setIsPlaying(false);
          setIsPaused(false);
        }
      };

      utter.onerror = () => {
        if (cancelledRef.current) return;
        clearHighlight();
        setIsPlaying(false);
        setIsPaused(false);
      };

      window.speechSynthesis.speak(utter);
    },
    [supported, clearHighlight, highlightDom],
  );

  const startQueue = useCallback(
    (queue: AudioChunk[], startAt = 0) => {
      if (!supported) {
        onNotify?.('المتصفح الحالي لا يدعم القراءة الصوتية (Web Speech API)');
        return;
      }
      if (queue.length === 0) return;
      chunksRef.current = queue;
      setChunks(queue);
      speakAt(Math.max(0, Math.min(startAt, queue.length - 1)));
    },
    [supported, onNotify, speakAt],
  );

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (supported) {
      window.speechSynthesis.cancel();
    }
    clearHighlight();
    chunksRef.current = [];
    setChunks([]);
    setCurrentIndex(0);
    setIsPlaying(false);
    setIsPaused(false);
  }, [supported, clearHighlight]);

  const togglePlayPause = useCallback(() => {
    if (!supported || chunksRef.current.length === 0) return;
    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    } else if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      speakAt(indexRef.current);
    }
  }, [supported, isPlaying, isPaused, speakAt]);

  const nextChunk = useCallback(() => {
    if (indexRef.current + 1 < chunksRef.current.length) {
      speakAt(indexRef.current + 1);
    }
  }, [speakAt]);

  const prevChunk = useCallback(() => {
    if (indexRef.current > 0) {
      speakAt(indexRef.current - 1);
    }
  }, [speakAt]);

  const setRate = useCallback(
    (nextRate: number) => {
      setRateState(nextRate);
      rateRef.current = nextRate;
      if (isPlaying && !isPaused && chunksRef.current.length > 0) {
        speakAt(indexRef.current);
      }
    },
    [isPlaying, isPaused, speakAt],
  );

  const setPitch = useCallback(
    (nextPitch: number) => {
      setPitchState(nextPitch);
      pitchRef.current = nextPitch;
      if (isPlaying && !isPaused && chunksRef.current.length > 0) {
        speakAt(indexRef.current);
      }
    },
    [isPlaying, isPaused, speakAt],
  );

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (supported) {
        window.speechSynthesis.cancel();
      }
      clearHighlight();
    };
  }, [supported, clearHighlight]);

  return {
    supported,
    chunks,
    currentIndex,
    isPlaying,
    isPaused,
    rate,
    pitch,
    voices,
    selectedVoiceUri,
    startQueue,
    togglePlayPause,
    nextChunk,
    prevChunk,
    stop,
    setRate,
    setPitch,
    setSelectedVoiceUri,
  };
}
