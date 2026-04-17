import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, Play, Pause, Upload, Trash2, Volume2, Wand2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { voiceAPI, aiAPI } from '../services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function Voice() {
  const { user, updateUser } = useAuthStore();
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceName, setVoiceName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [textToSpeak, setTextToSpeak] = useState('Hello, this is my cloned voice!');
  const [isGenerating, setIsGenerating] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Start recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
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
      const file = new File([recordedBlob], 'voice.webm', { type: 'audio/webm' });
      const response = await voiceAPI.uploadVoice(file, voiceName || 'My Voice');
      
      if (response.data.success) {
        toast.success('Voice uploaded successfully!');
        // Update user voices in store
        const newVoices = [...(user?.voices || []), response.data.data.voice];
        updateUser({ voices: newVoices });
        setRecordedBlob(null);
        setVoiceName('');
      }
    } catch (error) {
      toast.error('Failed to upload voice');
    } finally {
      setIsUploading(false);
    }
  };

  // Delete voice
  const deleteVoice = async (voiceId: string) => {
    try {
      await voiceAPI.deleteVoice(voiceId);
      const newVoices = user?.voices?.filter(v => v._id !== voiceId) || [];
      updateUser({ voices: newVoices });
      toast.success('Voice deleted');
    } catch (error) {
      toast.error('Failed to delete voice');
    }
  };

  // Generate speech with cloned voice (mock)
  const generateSpeech = async () => {
    setIsGenerating(true);
    try {
      // In production, this would call the API with a voiceId
      // For demo, we'll use TTS
      const response = await aiAPI.textToSpeech(textToSpeak);
      toast.success('Speech generated! (Add ELEVENLABS_API_KEY for real cloning)');
    } catch (error) {
      toast.error('Failed to generate speech');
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

              <div className="p-4 bg-violet-500/10 rounded-lg border border-violet-500/20">
                <p className="text-sm text-violet-300">
                  💡 Add ELEVENLABS_API_KEY to your .env file for real voice cloning with AI.
                </p>
              </div>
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
                <div key={voice._id} className="glass-card p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                      <Volume2 className="w-5 h-5 text-cyan-400" />
                    </div>
                    <button
                      onClick={() => voice._id && deleteVoice(voice._id)}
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
