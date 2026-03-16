const express = require('express');
const cors = require('cors');
const { AccessToken } = require('livekit-server-sdk');

const app = express();
app.use(cors());
app.use(express.json());

// Las llaves reales las leerá automáticamente de las Variables de Entorno en Render
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY || "devkey";
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET || "secret";

// Nuestro endpoint /getToken (¡AQUÍ ESTÁ EL CAMBIO A ASYNC!)
app.post('/getToken', async (req, res) => {
    const { roomName, participantName, isHost } = req.body;

    if (!roomName || !participantName) {
        return res.status(400).json({ error: 'Faltan datos (roomName o participantName)' });
    }

    // Generamos una identidad única para LiveKit
    const identity = `${participantName}-${Math.floor(Math.random() * 10000)}`;

    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
        identity: identity,
        name: participantName,
    });

    // Permisos exactos: Si es isHost (influencer) puede transmitir, si no, solo mira.
    at.addGrant({
        roomJoin: true,
        room: roomName,
        canPublish: isHost === true,
        canSubscribe: true,
        canPublishData: true,
    });

    // Devolvemos el token a Flutter (¡AQUÍ ESTÁ EL AWAIT ESPERANDO LA PROMESA!)
    res.json({ token: await at.toJwt() });
});

// Render inyecta su propio puerto automáticamente
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Taquilla de HYPR encendida en el puerto ${PORT}`);
});