"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const mongoose_1 = __importDefault(require("mongoose"));
const path_1 = __importDefault(require("path"));
const mongodb_memory_server_1 = require("mongodb-memory-server");
// Load env vars
dotenv_1.default.config();
// Import routes
const auth_1 = __importDefault(require("./routes/auth"));
const user_1 = __importDefault(require("./routes/user"));
const ai_1 = __importDefault(require("./routes/ai"));
const lessons_1 = __importDefault(require("./routes/lessons"));
const voice_1 = __importDefault(require("./routes/voice"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
const allowedOrigins = new Set([frontendUrl]);
let memoryMongoServer = null;
// Middleware
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        // Allow non-browser tools (curl/Postman) without Origin header.
        if (!origin)
            return callback(null, true);
        // Allow configured frontend origin.
        if (allowedOrigins.has(origin))
            return callback(null, true);
        // In local development, allow localhost on any port for Vite restarts.
        if (process.env.NODE_ENV !== 'production') {
            const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
            if (isLocalhost)
                return callback(null, true);
        }
        return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true
}));
app.use(express_1.default.json({ limit: '50mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '50mb' }));
// Static files for uploads
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, 'uploads')));
// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Talkify API is running',
        timestamp: new Date().toISOString(),
        mongodb: mongoose_1.default.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});
// Routes
app.use('/api/auth', auth_1.default);
app.use('/api/user', user_1.default);
app.use('/api/ai', ai_1.default);
app.use('/api/lessons', lessons_1.default);
app.use('/api/voice', voice_1.default);
// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});
// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});
// Connect to MongoDB and start server
const startServer = async () => {
    let startedWithMemoryMongo = false;
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/talkify';
        await mongoose_1.default.connect(mongoUri);
        console.log('✅ MongoDB Connected');
    }
    catch (error) {
        console.error('❌ MongoDB Connection Error:', error);
        // Development fallback: start in-memory MongoDB so auth/features still work locally.
        if (process.env.NODE_ENV !== 'production') {
            try {
                memoryMongoServer = await mongodb_memory_server_1.MongoMemoryServer.create();
                const memoryUri = memoryMongoServer.getUri();
                await mongoose_1.default.connect(memoryUri);
                startedWithMemoryMongo = true;
                console.log('⚠️  Using in-memory MongoDB fallback (data resets on restart)');
            }
            catch (memoryError) {
                console.error('❌ Failed to start in-memory MongoDB fallback:', memoryError);
            }
        }
    }
    finally {
        app.listen(PORT, () => {
            const modeLabel = startedWithMemoryMongo
                ? 'with in-memory MongoDB'
                : mongoose_1.default.connection.readyState === 1
                    ? 'with MongoDB'
                    : 'without MongoDB (some features may not work)';
            console.log(`🚀 Server running on port ${PORT} (${modeLabel})`);
            console.log(`📚 API Documentation: http://localhost:${PORT}/api/health`);
        });
    }
};
startServer();
exports.default = app;
//# sourceMappingURL=server.js.map