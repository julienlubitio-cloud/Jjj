const express = require('express');
const ffmpeg = require('fluent-ffmpeg');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(express.json());

// 1. SERVIR LE SITE WEB (Directement depuis la racine)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 2. ROUTE DE DIAGNOSTIC / PING
app.get('/ping', (req, res) => {
    res.send(`🚀 API ClipForge en ligne !`);
});

// 3. ROUTE DE DÉCOUPE FFMPEG
app.post('/api/cut', upload.single('video'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('Erreur : Vidéo manquante.');
    }

    try {
        const settings = JSON.parse(req.body.settings);
        const outputPath = path.join(__dirname, 'outputs', `hd-clip-${Date.now()}.mp4`);

        console.log(`🎬 Traitement API : ${req.file.originalname} (Start: ${settings.start}s, Durée: ${settings.duration}s)`);

        ffmpeg(req.file.path)
            .setStartTime(settings.start)
            .setDuration(settings.duration)
            .videoCodec('libx264')
            .audioCodec('aac')
            .audioBitrate('192k') // Son haute qualité
            .outputOptions([
                '-crf 16',        // Qualité quasi sans perte (Lossless quality)
                '-preset medium', // Meilleure compression d'image
                '-pix_fmt yuv420p'// Compatibilité maximale (Smartphones, TikTok)
            ])
            .on('error', (err) => {
                console.error('❌ Erreur FFmpeg:', err.message);
                if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
                res.status(500).send('Erreur lors du traitement HD.');
            })
            .on('end', () => {
                console.log('✅ Traitement terminé. Envoi du fichier...');
                res.download(outputPath, (err) => {
                    if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
                    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                });
            })
            .save(outputPath);

    } catch (error) {
        console.error("❌ Erreur serveur générale:", error);
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).send("Erreur interne du serveur.");
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log('============================================');
    console.log('🔥 CLIPFORGE HQ UNIFIÉ DÉMARRÉ');
    console.log(`📍 Port : ${PORT}`);
    console.log('============================================');
});

