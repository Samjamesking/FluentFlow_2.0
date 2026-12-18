import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Clock,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { SPEAKING_SCENARIOS } from '../data/speakingData';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { API_BASE_URL } from '../lib/supabase';

export const SpeakingStudioPage: React.FC = () => {
  const { accessToken } = useAuth();
  const { activities, logActivity } = useLearning();

  const [selectedId, setSelectedId] = useState(SPEAKING_SCENARIOS[0].id);
  const scenario = useMemo(
    () => SPEAKING_SCENARIOS.find((s) => s.id === selectedId) || SPEAKING_SCENARIOS[0],
    [selectedId]
  );

  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; isDemo: boolean } | null>(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<number | null>(null);

  const speakingHistory = useMemo(
    () => activities.filter((a) => a.module_type === 'speaking').slice(0, 6),
    [activities]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const startRecording = async () => {
    setMicError('');
    setFeedback(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;

      // Browser Speech-to-Text when available
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        const recognition = new SpeechRec();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognition.onresult = (event: any) => {
          let finalStr = '';
          for (let i = 0; i < event.results.length; i += 1) {
            finalStr += `${event.results[i][0].transcript} `;
          }
          setTranscript(finalStr.trim());
        };
        recognition.start();
        recognitionRef.current = recognition;
      }

      setSeconds(0);
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMicError(
        'Microphone permission was denied or no microphone was detected. You can still type or paste your spoken response below to receive feedback.'
      );
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsRecording(false);
  };

  const speakPhrase = (phrase: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(phrase);
      u.lang = 'en-US';
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    }
  };

  const handleGetFeedback = async () => {
    if (!transcript.trim()) return;
    setLoadingFeedback(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/coach`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          mode: 'speaking_feedback',
          message: transcript,
          context: `Scenario: ${scenario.title}. Situation: ${scenario.situation}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not evaluate response.');

      setFeedback({ text: data.reply, isDemo: Boolean(data.isDemo) });

      await logActivity({
        module_type: 'speaking',
        item_id: scenario.id,
        item_title: `Speaking: ${scenario.title}`,
        status: 'completed',
        duration_seconds: Math.max(seconds, 30),
      });
    } catch (err) {
      setMicError(err instanceof Error ? err.message : 'Unable to reach AI feedback service.');
    } finally {
      setLoadingFeedback(false);
    }
  };

  const formattedTime = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Speaking Studio</span>
        <h1 className="font-heading text-3xl font-bold text-navy mt-1">
          Interactive Conversation Practice
        </h1>
        <p className="text-slate-600 mt-1">
          Choose a real-life scenario, record your voice, review live speech-to-text, and get instant coaching feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scenario Picker */}
        <aside className="lg:col-span-4 space-y-2.5">
          {SPEAKING_SCENARIOS.map((sc) => {
            const active = sc.id === scenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setSelectedId(sc.id);
                  setFeedback(null);
                  setAudioUrl(null);
                  setTranscript('');
                  setSeconds(0);
                }}
                className={`w-full text-left rounded-2xl p-4 border transition ${
                  active
                    ? 'bg-navy text-white border-navy shadow-md'
                    : 'bg-white border-slate-200 text-navy hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-semibold mb-0.5">
                  <span className={active ? 'text-aqua' : 'text-teal-700'}>{sc.category}</span>
                  <span className={active ? 'text-slate-300' : 'text-slate-400'}>{sc.difficulty}</span>
                </div>
                <p className="font-heading font-bold text-sm">{sc.title}</p>
              </button>
            );
          })}
        </aside>

        {/* Active Studio */}
        <section className="lg:col-span-8 space-y-6">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <span className="rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
                  {scenario.difficulty} • ~{scenario.estimatedMinutes} min
                </span>
                <h2 className="font-heading text-2xl font-bold text-navy mt-2">{scenario.title}</h2>
                <p className="text-sm text-slate-600 mt-1">{scenario.description}</p>
              </div>
              <div className="rounded-2xl bg-navy text-white px-4 py-2.5 flex items-center gap-2 font-mono text-sm">
                <Clock className="h-4 w-4 text-aqua" />
                {formattedTime}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-brandBlue">Scenario Situation</p>
              <p className="text-sm text-navy font-medium">{scenario.situation}</p>
              <div className="pt-2">
                <p className="text-xs font-semibold text-slate-500 mb-1.5">Prompts to cover in your answer:</p>
                <ul className="space-y-1 text-sm text-slate-700">
                  {scenario.promptQuestions.map((q) => (
                    <li key={q}>• {q}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Useful Phrases */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-navy mb-2">
                Useful Phrases (Click to Hear Pronunciation)
              </p>
              <div className="flex flex-wrap gap-2">
                {scenario.usefulPhrases.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => speakPhrase(phrase)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 border border-teal-200 px-3 py-1.5 text-xs font-medium text-navy hover:bg-teal/20 transition"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-teal-700" />
                    {phrase}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-2.5">
                <strong>Pronunciation Tip:</strong> {scenario.pronunciationTip}
              </p>
            </div>

            {/* Recording Controls */}
            <div className="rounded-2xl bg-navy text-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      className="inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-2.5 text-sm font-bold text-navy hover:bg-aqua transition"
                    >
                      <Mic className="h-4 w-4" />
                      Start Recording
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-600 transition animate-pulse"
                    >
                      <Square className="h-4 w-4 fill-white" />
                      Stop Recording
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setTranscript('');
                      setFeedback(null);
                      setAudioUrl(null);
                      setSeconds(0);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-semibold hover:bg-white/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                </div>

                <span className="text-xs text-aqua">
                  {speechSupported
                    ? 'Speech-to-Text supported in this browser'
                    : 'Type transcript below if browser Speech-to-Text is unavailable'}
                </span>
              </div>

              {audioUrl && (
                <div className="pt-2 flex items-center gap-3">
                  <Play className="h-4 w-4 text-aqua shrink-0" />
                  <audio controls src={audioUrl} className="w-full h-9" />
                </div>
              )}
            </div>

            {micError && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
                <MicOff className="h-4 w-4 shrink-0" />
                <span>{micError}</span>
              </div>
            )}

            {/* Transcript + AI Feedback */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-navy">
                Your Spoken Transcript (auto-filled when recording or type/edit below)
              </label>
              <textarea
                rows={4}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Click Start Recording and speak aloud, or type your practice response here..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-navy focus:bg-white focus:border-teal focus:outline-none"
              />
              <button
                type="button"
                disabled={!transcript.trim() || loadingFeedback}
                onClick={handleGetFeedback}
                className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-50 transition"
              >
                <Sparkles className="h-4 w-4 text-aqua" />
                {loadingFeedback ? 'Analyzing Response...' : 'Get AI Speaking Feedback'}
              </button>
            </div>

            {feedback && (
              <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-heading font-bold text-navy text-sm">
                    <Bot className="h-4 w-4 text-teal-700" />
                    Coach Feedback
                  </span>
                  {feedback.isDemo && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                      Demo Mode
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{feedback.text}</p>
              </div>
            )}
          </div>

          {/* Practice History */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6">
            <h3 className="font-heading text-base font-bold text-navy mb-3">Recent Speaking Practice History</h3>
            {speakingHistory.length === 0 ? (
              <p className="text-sm text-slate-500">No speaking sessions logged yet. Complete a prompt above to start!</p>
            ) : (
              <div className="space-y-2">
                {speakingHistory.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm">
                    <span className="font-medium text-navy">{item.item_title}</span>
                    <span className="text-xs text-slate-500">
                      {Math.round(item.duration_seconds)}s • {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
