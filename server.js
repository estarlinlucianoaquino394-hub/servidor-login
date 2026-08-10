const express = require("express");

const app = express();
app.use(express.json());

// Memoria temporal de las keys
const keys = new Map();

// Página principal para comprobar que el servidor está vivo
app.get("/", (req, res) => {
    res.json({
        status: "online",
        message: "Servidor de autenticación funcionando"
    });
});

// Generar una key
// Body:
// { "minutos": 60 }
// o
// { "horas": 2 }
app.post("/generate", (req, res) => {
    let minutos = Number(req.body.minutos);

    if (!Number.isFinite(minutos) || minutos <= 0) {
        const horas = Number(req.body.horas);

        if (Number.isFinite(horas) && horas > 0) {
            minutos = horas * 60;
        } else {
            minutos = 60;
        }
    }

    // Limitar valores absurdamente grandes
    minutos = Math.min(minutos, 60 * 24 * 30);

    const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let key = "";

    for (let i = 0; i < 12; i++) {
        key += caracteres.charAt(
            Math.floor(Math.random() * caracteres.length)
        );
    }

    const creada = Date.now();
    const expira = creada + (minutos * 60 * 1000);

    keys.set(key, {
        creada,
        expira
    });

    res.json({
        status: "ok",
        key,
        minutos,
        creada,
        expira
    });
});

// Validar una key
app.post("/login", (req, res) => {
    const key = String(req.body.key || "").trim();

    if (!key) {
        return res.status(400).json({
            status: "error",
            message: "Falta la key"
        });
    }

    const datos = keys.get(key);

    if (!datos) {
        return res.status(401).json({
            status: "error",
            message: "Key invalida"
        });
    }

    if (Date.now() >= datos.expira) {
        keys.delete(key);

        return res.status(401).json({
            status: "error",
            message: "Key expirada"
        });
    }

    const segundosRestantes = Math.floor(
        (datos.expira - Date.now()) / 1000
    );

    res.json({
        status: "ok",
        message: "Autenticacion correcta",
        expira: datos.expira,
        segundosRestantes
    });
});

// Eliminar automáticamente keys expiradas
setInterval(() => {
    const ahora = Date.now();

    for (const [key, datos] of keys.entries()) {
        if (ahora >= datos.expira) {
            keys.delete(key);
        }
    }
}, 60 * 1000);

// IMPORTANTE: Render proporciona el puerto mediante process.env.PORT
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});
