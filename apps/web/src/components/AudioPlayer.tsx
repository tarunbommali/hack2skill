'use client';

import { useState, useRef, useEffect } from 'react';
import { languageApi } from '@/lib/api';

interface AudioPlayerProps {
  text: string;
  language?: string;
  autoPlay?: boolean;
}

export default function AudioPlayer({ text, language = 'hi', autoPlay = false }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (autoPlay && text) {
      playAudio();
    }
  }, [text, autoPlay]);

  const playAudio = async () => {
    try {
      setError('');
      const response = await languageApi.post(
        '/speech/text-to-speech',
        { text, language },
        { responseType: 'blob' }
      );

      const audioBlob = new Blob([response.data], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(audioBlob);

      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (err) {
      setError('Failed to generate audio');
      console.error(err);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={playAudio}
        disabled={isPlaying}
        className="p-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </button>
      <audio ref={audioRef} onEnded={handleEnded} className="hidden" />
      {error && <span className="text-sm text-red-600">{error}</span>}
    </div>
  );
}
