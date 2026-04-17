"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSpeech = exports.cloneVoice = exports.deleteVoice = exports.uploadVoice = exports.getVoices = exports.getVoiceServiceStatus = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const axios_1 = __importDefault(require("axios"));
const form_data_1 = __importDefault(require("form-data"));
const User_1 = __importDefault(require("../models/User"));
const MONGO_ID_HEX = /^[a-f0-9]{24}$/i;
/** ElevenLabs IVC: higher similarity_boost = closer to uploaded sample (0–1). */
const elevenLabsTtsSettings = () => ({
    stability: Number(process.env.ELEVENLABS_STABILITY ?? 0.45),
    similarity_boost: Number(process.env.ELEVENLABS_SIMILARITY_BOOST ?? 0.88),
    style: Number(process.env.ELEVENLABS_STYLE ?? 0),
    use_speaker_boost: (process.env.ELEVENLABS_SPEAKER_BOOST ?? 'true') !== 'false'
});
function elevenLabsErrorMessage(err) {
    const e = err;
    const detail = e?.response?.data?.detail;
    if (typeof detail === 'string')
        return detail;
    if (detail && typeof detail === 'object' && 'message' in detail) {
        return String(detail.message);
    }
    return e?.message || 'ElevenLabs request failed';
}
/** Returns voice_id or an error string for API responses. */
async function createElevenLabsVoiceFromFile(localAudioPath, displayName, language) {
    if (!process.env.ELEVENLABS_API_KEY) {
        return { voiceId: null, error: 'ELEVENLABS_API_KEY is not set on the server' };
    }
    const fileName = path_1.default.basename(localAudioPath) || 'sample.webm';
    try {
        const formData = new form_data_1.default();
        formData.append('name', displayName.slice(0, 40));
        formData.append('description', 'Talkify instant voice clone');
        formData.append('labels', JSON.stringify({ language: language || 'en' }));
        formData.append('files', fs_1.default.createReadStream(localAudioPath), fileName);
        const cloneResponse = await axios_1.default.post('https://api.elevenlabs.io/v1/voices/add', formData, {
            headers: {
                'xi-api-key': process.env.ELEVENLABS_API_KEY,
                ...formData.getHeaders()
            },
            timeout: 120000,
            maxContentLength: Infinity,
            maxBodyLength: Infinity
        });
        const id = cloneResponse.data?.voice_id;
        if (!id) {
            return { voiceId: null, error: 'ElevenLabs did not return a voice id' };
        }
        return { voiceId: id };
    }
    catch (err) {
        return { voiceId: null, error: elevenLabsErrorMessage(err) };
    }
}
const getVoiceServiceStatus = (_req, res) => {
    res.json({
        success: true,
        data: {
            elevenLabsConfigured: Boolean(process.env.ELEVENLABS_API_KEY),
            openaiConfigured: Boolean(process.env.OPENAI_API_KEY)
        }
    });
};
exports.getVoiceServiceStatus = getVoiceServiceStatus;
// Ensure uploads directory exists
const uploadsDir = path_1.default.join(__dirname, '..', 'uploads', 'voices');
if (!fs_1.default.existsSync(uploadsDir)) {
    fs_1.default.mkdirSync(uploadsDir, { recursive: true });
}
// Get user's voices
const getVoices = async (req, res) => {
    try {
        const userId = req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        const user = await User_1.default.findById(userId).select('voices');
        res.json({
            success: true,
            data: { voices: user?.voices || [] }
        });
    }
    catch (error) {
        console.error('Get voices error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get voices'
        });
    }
};
exports.getVoices = getVoices;
// Upload voice sample
const uploadVoice = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { name, language } = req.body;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No audio file provided'
            });
        }
        // Save file info to user
        const audioUrl = `/uploads/voices/${req.file.filename}`;
        const user = await User_1.default.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        user.voices.push({
            name: name || `Voice ${user.voices.length + 1}`,
            audioUrl,
            language: language || 'en',
            elevenLabsVoiceId: null,
            createdAt: new Date()
        });
        await user.save();
        const savedVoice = user.voices[user.voices.length - 1];
        const localAudioPath = path_1.default.join(__dirname, '..', savedVoice.audioUrl.replace(/^\/+/, ''));
        let elevenLabsCloneError = null;
        // Create ElevenLabs clone immediately so playback uses your voice (requires API key + file on disk).
        if (process.env.ELEVENLABS_API_KEY && fs_1.default.existsSync(localAudioPath)) {
            const result = await createElevenLabsVoiceFromFile(localAudioPath, savedVoice.name || 'My Voice', savedVoice.language || 'en');
            if (result.voiceId) {
                savedVoice.elevenLabsVoiceId = result.voiceId;
                await user.save();
            }
            else {
                elevenLabsCloneError = result.error || 'ElevenLabs clone failed';
                console.error('ElevenLabs auto-clone on upload:', elevenLabsCloneError);
            }
        }
        res.json({
            success: true,
            message: 'Voice sample uploaded successfully',
            data: {
                voice: savedVoice,
                elevenLabsCloneError
            }
        });
    }
    catch (error) {
        console.error('Upload voice error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload voice'
        });
    }
};
exports.uploadVoice = uploadVoice;
// Delete voice
const deleteVoice = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { voiceId } = req.params;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        const user = await User_1.default.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        // Find voice
        const voiceIndex = user.voices.findIndex((v) => v._id?.toString() === voiceId);
        if (voiceIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Voice not found'
            });
        }
        // Delete file
        const voice = user.voices[voiceIndex];
        const filePath = path_1.default.join(__dirname, '..', voice.audioUrl.replace(/^\/+/, ''));
        if (fs_1.default.existsSync(filePath)) {
            fs_1.default.unlinkSync(filePath);
        }
        // Remove from user
        user.voices.splice(voiceIndex, 1);
        await user.save();
        res.json({
            success: true,
            message: 'Voice deleted successfully'
        });
    }
    catch (error) {
        console.error('Delete voice error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete voice'
        });
    }
};
exports.deleteVoice = deleteVoice;
const cloneVoice = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { name, language, text, voiceId } = req.body;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        const user = await User_1.default.findById(userId).select('voices');
        if (!user || user.voices.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Upload a voice sample before cloning'
            });
        }
        const voiceSample = voiceId
            ? user.voices.find((v) => v._id?.toString() === voiceId)
            : user.voices[user.voices.length - 1];
        if (!voiceSample) {
            return res.status(404).json({
                success: false,
                message: 'Selected voice sample not found'
            });
        }
        if (voiceSample.elevenLabsVoiceId && process.env.ELEVENLABS_API_KEY) {
            return res.json({
                success: true,
                message: 'Voice already cloned',
                data: {
                    voiceId: voiceSample.elevenLabsVoiceId,
                    sourceVoiceId: voiceSample._id?.toString(),
                    name: name || voiceSample.name || 'My Cloned Voice',
                    language: language || voiceSample.language || 'en',
                    generatedText: text || 'Hello, this is my cloned voice!',
                    audioBase64: null
                }
            });
        }
        if (!process.env.ELEVENLABS_API_KEY) {
            return res.json({
                success: true,
                message: 'Voice clone prepared in demo mode',
                data: {
                    voiceId: voiceSample._id?.toString(),
                    name: name || voiceSample.name || 'My Cloned Voice',
                    language: language || voiceSample.language || 'en',
                    generatedText: text || 'Hello, this is my cloned voice!',
                    audioBase64: null,
                    message: 'Add ELEVENLABS_API_KEY to enable real voice cloning.'
                }
            });
        }
        const localAudioPath = path_1.default.join(__dirname, '..', voiceSample.audioUrl.replace(/^\/+/, ''));
        if (!fs_1.default.existsSync(localAudioPath)) {
            return res.status(404).json({
                success: false,
                message: 'Voice sample file is missing, please upload again'
            });
        }
        const cloneResult = await createElevenLabsVoiceFromFile(localAudioPath, name || voiceSample.name || `Talkify Voice ${Date.now()}`, language || voiceSample.language || 'en');
        if (!cloneResult.voiceId) {
            return res.status(502).json({
                success: false,
                message: cloneResult.error || 'Voice cloning failed'
            });
        }
        voiceSample.elevenLabsVoiceId = cloneResult.voiceId;
        await user.save();
        res.json({
            success: true,
            message: 'Voice clone created successfully',
            data: {
                voiceId: cloneResult.voiceId,
                sourceVoiceId: voiceSample._id?.toString(),
                name: name || voiceSample.name || 'My Cloned Voice',
                language: language || voiceSample.language || 'en',
                generatedText: text || 'Hello, this is my cloned voice!',
                audioBase64: null
            }
        });
    }
    catch (error) {
        console.error('Clone voice error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to clone voice'
        });
    }
};
exports.cloneVoice = cloneVoice;
// Generate speech with cloned voice
const generateSpeech = async (req, res) => {
    try {
        const { voiceId, text } = req.body;
        const userId = req.user?._id;
        if (!voiceId || !text) {
            return res.status(400).json({
                success: false,
                message: 'Voice ID and text are required'
            });
        }
        // Resolve Mongo subdocument id → stored ElevenLabs voice id (same voice you cloned).
        let ttsVoiceId = voiceId;
        if (MONGO_ID_HEX.test(ttsVoiceId) && userId) {
            const user = await User_1.default.findById(userId).select('voices');
            const sub = user?.voices?.find((v) => v._id?.toString() === ttsVoiceId);
            if (sub?.elevenLabsVoiceId) {
                ttsVoiceId = sub.elevenLabsVoiceId;
            }
        }
        // Still a Mongo id → no ElevenLabs clone saved yet.
        const looksLikeMongoId = MONGO_ID_HEX.test(ttsVoiceId);
        const sendOpenAiTts = async () => {
            if (!process.env.OPENAI_API_KEY)
                return false;
            try {
                const ttsResponse = await axios_1.default.post('https://api.openai.com/v1/audio/speech', {
                    model: 'tts-1',
                    voice: 'alloy',
                    input: text,
                    response_format: 'mp3'
                }, {
                    headers: {
                        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                        'Content-Type': 'application/json'
                    },
                    responseType: 'arraybuffer'
                });
                const audioBase64 = Buffer.from(ttsResponse.data).toString('base64');
                res.json({
                    success: true,
                    data: {
                        text,
                        audioBase64,
                        mimeType: 'audio/mpeg',
                        message: looksLikeMongoId
                            ? 'Using OpenAI speech (sample id is not an ElevenLabs voice). Add ELEVENLABS_API_KEY and clone for matched voice.'
                            : undefined
                    }
                });
                return true;
            }
            catch (e) {
                console.error('OpenAI TTS in generateSpeech:', e);
                return false;
            }
        };
        // ElevenLabs: use resolved voice id (not Mongo) + voice_settings for similarity to your sample.
        if (process.env.ELEVENLABS_API_KEY && !looksLikeMongoId) {
            try {
                const ttsResponse = await axios_1.default.post(`https://api.elevenlabs.io/v1/text-to-speech/${ttsVoiceId}`, {
                    text,
                    model_id: 'eleven_multilingual_v2',
                    voice_settings: elevenLabsTtsSettings()
                }, {
                    headers: {
                        'xi-api-key': process.env.ELEVENLABS_API_KEY,
                        'Content-Type': 'application/json'
                    },
                    responseType: 'arraybuffer'
                });
                const audioBase64 = Buffer.from(ttsResponse.data).toString('base64');
                return res.json({
                    success: true,
                    data: {
                        text,
                        audioBase64,
                        mimeType: 'audio/mpeg'
                    }
                });
            }
            catch (elError) {
                console.error('ElevenLabs generateSpeech error:', elError);
                if (await sendOpenAiTts())
                    return;
            }
        }
        else if (await sendOpenAiTts()) {
            return;
        }
        return res.json({
            success: true,
            data: {
                text,
                audioBase64: null,
                message: 'Add ELEVENLABS_API_KEY for real voice cloning, or OPENAI_API_KEY for generic speech only.'
            }
        });
    }
    catch (error) {
        console.error('Generate speech error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate speech'
        });
    }
};
exports.generateSpeech = generateSpeech;
//# sourceMappingURL=voiceController.js.map