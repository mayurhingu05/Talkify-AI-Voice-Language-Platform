import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, Play, Pause, Upload, Trash2, Volume2, Wand2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { voiceAPI, aiAPI } from '../services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import type { AxiosError } from 'axios';

const playTtsFromApi = async (text: string, language?: string): Promise<boolean> => {
  try {
    const response = await aiAPI.textToSpeech(text, undefined, language);
    if (response.status !== 200) return false;
    const ct = (response.headers['content-type'] || '') as string;
    if (ct.includes('audio') || ct.includes('mpeg')) {
      const blob = new Blob([response.data], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      try {
        await audio.play();
      } catch (playErr) {
        URL.revokeObjectURL(url);
        console.warn('Audio play blocked or failed:', playErr);
        return false;
      }
      audio.onended = () => URL.revokeObjectURL(url);
      return true;
    }
    const decoded = new TextDecoder().decode(response.data as ArrayBuffer);
    const json = JSON.parse(decoded);
    if (json?.data?.message) {
      toast.info(json.data.message as string);
    }
  } catch {
    // ignore
  }
  return false;
};

const voiceIdStr = (id: unknown) => (id == null ? '' : String(id));

const apiErr = (e: unknown) => {
  const ax = e as AxiosError<{ message?: string }>;
  return ax.response?.data?.message || ax.message || 'Request failed';
};

const speakInBrowser = (text: string, langCode?: string) => {
  if (!('speechSynthesis' in window)) return false;
  const map: Record<string, string> = {
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
    de: 'de-DE',
    it: 'it-IT',
    pt: 'pt-PT',
    ja: 'ja-JP',
    ko: 'ko-KR',
    zh: 'zh-CN',
    hi: 'hi-IN',
    ar: 'ar-SA',
    ru: 'ru-RU'
  };
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langCode ? map[langCode] || langCode : 'en-US';
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return true;
};

export default function Voice() {
  const { user, updateUser, fetchUser } = useAuthStore();
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceName, setVoiceName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [textToSpeak, setTextToSpeak] = useState('Hello, this is my cloned voice!');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('');
  const [elevenLabsReady, setElevenLabsReady] = useState<boolean | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!selectedVoiceId && user?.voices && user.voices.length > 0) {
      setSelectedVoiceId(voiceIdStr(user.voices[0]._id));
    }
  }, [user?.voices, selectedVoiceId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await voiceAPI.getStatus();
        if (!cancelled && res.data.success) {
          setElevenLabsReady(Boolean(res.data.data.elevenLabsConfigured));
        }
      } catch {
        if (!cancelled) setElevenLabsReady(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Start recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType =
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : '';
      const mediaRecorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blobType = mediaRecorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: blobType });
        setRecordedBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      toast.error('Could not access microphone');
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Play recorded audio
  const playRecording = () => {
    if (recordedBlob && audioRef.current) {
      const url = URL.createObjectURL(recordedBlob);
      audioRef.current.src = url;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  // Upload voice
  const uploadVoice = async () => {
    if (!recordedBlob) {
      toast.error('Please record audio first');
      return;
    }

    setIsUploading(true);
    try {
      const file = new File([recordedBlob], 'voice.webm', { type: recordedBlob.type || 'audio/webm' });
      const response = await voiceAPI.uploadVoice(file, voiceName || 'My Voice');
      
      if (response.data.success) {
        toast.success('Voice uploaded successfully!');
        const cloneErr = response.data.data.elevenLabsCloneError as string | null | undefined;
        if (cloneErr) {
          toast.error(`Voice saved, but ElevenLabs clone failed: ${cloneErr}`);
        }
        const newVoice = response.data.data.voice;
        if (newVoice) {
          const newVoices = [...(user?.voices || []), newVoice];
          updateUser({ voices: newVoices });
          setSelectedVoiceId(voiceIdStr(newVoice._id));
        }
        await fetchUser();
        if (!cloneErr && newVoice?.elevenLabsVoiceId) {
          setElevenLabsReady(true);
        }
        setRecordedBlob(null);
        setVoiceName('');
      }
    } catch (error) {
      const ax = error as AxiosError<{ message?: string }>;
      if (ax.response?.status === 401) {
        useAuthStore.getState().logout();
        toast.error('Session expired. Please sign in again.');
      } else {
        toast.error(apiErr(error));
      }
    } finally {
      setIsUploading(false);
    }
  };

  // Delete voice
  const deleteVoice = async (voiceId: string) => {
    const id = voiceIdStr(voiceId);
    if (!id) {
      toast.error('Could not delete this voice. Refresh the page and try again.');
      return;
    }
    try {
      await voiceAPI.deleteVoice(id);
      const newVoices = user?.voices?.filter((v) => voiceIdStr(v._id) !== id) || [];
      updateUser({ voices: newVoices });
      if (selectedVoiceId === id) {
        setSelectedVoiceId(newVoices[0] ? voiceIdStr(newVoices[0]._id) : '');
      }
      await fetchUser();
      toast.success('Voice deleted');
    } catch (error) {
      const ax = error as AxiosError<{ message?: string }>;
      if (ax.response?.status === 401) {
        useAuthStore.getState().logout();
        toast.error('Session expired. Please sign in again.');
      } else {
        toast.error(apiErr(error));
      }
    }
  };

  const generateSpeech = async () => {
    if (!textToSpeak.trim()) {
      toast.error('Please enter text to speak');
      return;
    }

    if (!selectedVoiceId) {
      toast.error('Please upload and select a voice sample');
      return;
    }

    setIsGenerating(true);
    try {
      const selectedVoice = user?.voices?.find((voice) => voiceIdStr(voice._id) === selectedVoiceId);
      let effectiveVoiceId = selectedVoice?.elevenLabsVoiceId || '';

      if (!effectiveVoiceId) {
        const cloneResponse = await voiceAPI.cloneVoice({
          voiceId: selectedVoiceId,
          name: selectedVoice?.name,
          language: selectedVoice?.language,
          text: textToSpeak
        });
        effectiveVoiceId =
          (cloneResponse.data?.data?.voiceId as string | undefined) || selectedVoiceId;
        await fetchUser();
      }

      // Backend resolves Mongo voice id → ElevenLabs id; pass either.
      const response = await voiceAPI.generateSpeech(effectiveVoiceId, textToSpeak);
      const audioBase64 = response.data?.data?.audioBase64;
      const hint = response.data?.data?.message as string | undefined;

      if (audioBase64) {
        const mimeType = response.data?.data?.mimeType || 'audio/mpeg';
        const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
        try {
          await audio.play();
        } catch (playErr) {
          console.warn('Generated audio play failed:', playErr);
          toast.error('Playback was blocked. Click Generate again or check browser autoplay settings.');
          return;
        }
        toast.success(hint || 'Playing generated speech');
      } else {
        const played = await playTtsFromApi(textToSpeak, selectedVoice?.language || 'en');
        if (played) {
          toast.success('Playing speech');
        } else {
          speakInBrowser(textToSpeak, selectedVoice?.language || 'en');
          toast.info(
            'Add OPENAI_API_KEY or ELEVENLABS_API_KEY on the server for AI speech. Using browser speech.'
          );
        }
      }
    } catch (error) {
      const ax = error as AxiosError<{ message?: string }>;
      if (ax.response?.status === 401) {
        useAuthStore.getState().logout();
        toast.error('Session expired. Please sign in again.');
      } else {
        toast.error(apiErr(error));
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-10">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Voice Cloning
          </h1>
          <p className="text-gray-400">
            Record your voice and clone it to speak in any language
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recording Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Mic className="w-5 h-5 text-cyan-400" />
              Record Voice Sample
            </h2>

            {/* Recording Button */}
            <div className="flex justify-center mb-6">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
                  isRecording
                    ? 'bg-red-500/20 border-4 border-red-500 animate-pulse'
                    : 'bg-cyan-500/20 border-4 border-cyan-500 hover:bg-cyan-500/30'
                }`}
              >
                <Mic className={`w-10 h-10 ${isRecording ? 'text-red-400' : 'text-cyan-400'}`} />
              </button>
            </div>

            <p className="text-center text-gray-400 mb-6">
              {isRecording ? 'Recording... Click to stop' : 'Click to start recording'}
            </p>

            {/* Playback */}
            {recordedBlob && (
              <div className="mb-6 p-4 bg-white/5 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-400">Preview</span>
                  <button
                    onClick={playRecording}
                    className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                </div>
                <audio
                  ref={audioRef}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full"
                  controls
                />
              </div>
            )}

            {/* Voice Name & Upload */}
            {recordedBlob && (
              <div className="space-y-4">
                <Input
                  type="text"
                  placeholder="Name your voice (e.g., My Voice)"
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  className="bg-white/5 border-white/10 text-white"
                />
                <Button
                  onClick={uploadVoice}
                  disabled={isUploading}
                  className="w-full btn-primary"
                >
                  {isUploading ? (
                    'Uploading...'
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Save Voice
                    </>
                  )}
                </Button>
              </div>
            )}
          </motion.div>

          {/* Generate Speech Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-violet-400" />
              Generate Speech
            </h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Use Voice Sample</label>
                {(user?.voices?.length ?? 0) === 0 ? (
                  <p className="text-sm text-gray-500 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
                    Save a recording first — then pick it here.
                  </p>
                ) : (
                  <Select
                    value={selectedVoiceId || undefined}
                    onValueChange={(v) => setSelectedVoiceId(v)}
                  >
                    <SelectTrigger
                      className="h-11 w-full border-white/15 bg-[#141820] text-left text-white shadow-none hover:bg-white/5 focus:ring-cyan-500/30 [&_svg]:text-gray-400"
                      size="default"
                    >
                      <SelectValue placeholder="Choose a saved voice…" />
                    </SelectTrigger>
                    <SelectContent
                      position="popper"
                      className="z-[100] max-h-72 border-white/10 bg-[#141820] text-white shadow-xl"
                    >
                      {(user?.voices || []).map((voice) => {
                        const id = voiceIdStr(voice._id);
                        if (!id) return null;
                        return (
                          <SelectItem
                            key={id}
                            value={id}
                            className="cursor-pointer focus:bg-white/10 focus:text-white"
                          >
                            {voice.name} · {voice.language}
                            {voice.elevenLabsVoiceId ? ' · cloned' : ''}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-400 mb-2 block">Text to Speak</label>
                <textarea
                  value={textToSpeak}
                  onChange={(e) => setTextToSpeak(e.target.value)}
                  placeholder="Enter text to generate speech..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-gray-500 resize-none focus:outline-none focus:border-violet-400/50"
                />
              </div>

              <Button
                onClick={generateSpeech}
                disabled={isGenerating || !textToSpeak}
                className="w-full btn-primary bg-gradient-to-r from-violet-500 to-purple-500"
              >
                {isGenerating ? (
                  'Generating...'
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 mr-2" />
                    Generate Speech
                  </>
                )}
              </Button>

              {elevenLabsReady === false && (
                <div className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-100/90">
                  <span className="font-medium text-amber-200">Cloned voice matching is off: </span>
                  add <code className="rounded bg-black/30 px-1 py-0.5 text-amber-100">ELEVENLABS_API_KEY</code> to{' '}
                  <code className="rounded bg-black/30 px-1 py-0.5 text-amber-100">talkify/backend/.env</code>, restart the API, then upload again.
                  {' '}For generic AI speech without cloning, set <code className="rounded bg-black/30 px-1 py-0.5 text-amber-100">OPENAI_API_KEY</code> instead.
                </div>
              )}
              {elevenLabsReady === true && (
                <p className="text-xs text-gray-500">
                  Tip: longer, clear recordings (about a minute) clone more reliably. Optional env:{' '}
                  <code className="text-gray-400">ELEVENLABS_SIMILARITY_BOOST</code> (default 0.88).
                </p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Saved Voices */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4">Your Voices</h2>
          
          {user?.voices && user.voices.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {user.voices.map((voice) => (
                <div key={voiceIdStr(voice._id) || voice.name} className="glass-card p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                      <Volume2 className="w-5 h-5 text-cyan-400" />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void deleteVoice(voiceIdStr(voice._id));
                      }}
                      className="p-2 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-medium text-white mb-1">{voice.name}</h3>
                  <p className="text-sm text-gray-400 capitalize">{voice.language}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(voice.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card p-8 text-center">
              <Volume2 className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">No voices saved yet</p>
              <p className="text-sm text-gray-500 mt-1">
                Record and upload your first voice sample
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
