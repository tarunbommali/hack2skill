'use client';

import { useState, useRef } from 'react';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
}

export default function VoiceInput({ onTranscript }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunks.current.push(e.data);
        }
      };

      mediaRecorder.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
        await handleUpload(audioBlob);
      };

      mediaRecorder.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      setIsProcessing(true);
      // Stop all tracks to release microphone
      mediaRecorder.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleUpload = async (audioBlob: Blob) => {
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');
      // Pass language if needed, hardcoded for now or passed via props
      formData.append('language', 'en-IN');

      // 1. Upload and Start Job
      const uploadRes = await fetch('http://localhost:3003/api/v1/speech-to-text/aws', {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) {
        throw new Error('Upload failed');
      }

      const { data } = await uploadRes.json();
      const { jobId } = data;

      // 2. Poll for Status
      pollStatus(jobId);

    } catch (error) {
      console.error('Error uploading audio:', error);
      setIsProcessing(false);
    }
  };

  const pollStatus = async (jobId: string) => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`http://localhost:3003/api/v1/speech-to-text/aws/${jobId}`);
        const { data } = await res.json();

        if (data.status === 'COMPLETED') {
          clearInterval(interval);
          setIsProcessing(false);
          onTranscript(data.transcript);
        } else if (data.status === 'FAILED') {
          clearInterval(interval);
          setIsProcessing(false);
          alert('Transcription failed');
        }
        // If IN_PROGRESS, continue polling
      } catch (error) {
        clearInterval(interval);
        console.error('Polling error:', error);
        setIsProcessing(false);
      }
    }, 2000); // Poll every 2 seconds
  };

  return (
    <div className="text-center p-6">
      <div className="mb-4">
        {isProcessing ? (
          <div className="text-blue-600 font-semibold animate-pulse">
            Processing Audio...
          </div>
        ) : isRecording ? (
          <div className="text-red-500 font-semibold animate-pulse">
            Recording... (Click stop to finish)
          </div>
        ) : (
          <div className="text-gray-600">
            Click microphone to start recording
          </div>
        )}
      </div>

      <button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={isProcessing}
        className={`p-4 rounded-full transition-all duration-300 ${isRecording
            ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg scale-110'
            : 'bg-blue-500 hover:bg-blue-600 text-white shadow-md'
          } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
          {isRecording ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 7.5A2.25 2.25 0 017.5 5.25h9a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25h-9a2.25 2.25 0 01-2.25-2.25v-9z" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
          )}
        </svg>
      </button>
    </div>
  );
}
