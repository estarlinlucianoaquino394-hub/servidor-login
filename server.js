const express = require("express");
const app = express();

app.use(express.json());

let keys = [];

// generar key con tiempo
app.post("/generate", (req, res) => {
    const horas = req.body.horas || 1;

    const key = Math.random().toString(36).substring(2, 10);
    const expira = Date.now() + (horas * 60 * 60 * 1000);

    keys.push({ key, expira });

    res.json({ key, expira });
});

// login
app.post("/login", (req, res) => {
    const { key } = req.body;

    const encontrada = keys.find(k => k.key === key);

    if (!encontrada) {
        return res.status(401).json({ status: "invalida" });
    }

    if (Date.now() > encontrada.expira) {
        return res.status(401).json({ status: "expirada" });
    }

    res.json({ status: "ok" });
});

app.listen(3000, () => console.log("Servidor corriendo en puerto 3000"));
