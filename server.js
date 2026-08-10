const express = require("express");
const fs = require("fs");

const app = express();

app.use(express.json());

// =====================================================
// CONFIGURACIÓN
// =====================================================

const PORT = process.env.PORT || 3000;

// IMPORTANTE:
// En Render configura ADMIN_PASSWORD como variable de entorno.
// Si no existe, usará esta contraseña temporal.
const ADMIN_PASSWORD =
    process.env.ADMIN_PASSWORD || "CAMBIA-ESTA-CLAVE";

const DATABASE_FILE = "./users.json";

// =====================================================
// CARGAR USUARIOS
// =====================================================

let users = {};

if (fs.existsSync(DATABASE_FILE)) {

    try {

        users = JSON.parse(
            fs.readFileSync(DATABASE_FILE, "utf8")
        );

    } catch (error) {

        console.log(
            "No se pudo leer users.json. Se iniciará vacío."
        );

        users = {};

    }

}

// =====================================================
// GUARDAR USUARIOS
// =====================================================

function saveUsers() {

    fs.writeFileSync(
        DATABASE_FILE,
        JSON.stringify(users, null, 2)
    );

}

// =====================================================
// GENERAR TEXTO ALEATORIO
// =====================================================

function randomText(length) {

    const characters =
        "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

    let result = "";

    for (let i = 0; i < length; i++) {

        result += characters.charAt(
            Math.floor(
                Math.random() * characters.length
            )
        );

    }

    return result;

}

// =====================================================
// PÁGINA PRINCIPAL
// =====================================================

app.get("/", (req, res) => {

    res.json({

        status: "online",

        message:
            "Servidor de autenticación funcionando"

    });

});

// =====================================================
// GENERADOR WEB
// =====================================================

app.get("/generator", (req, res) => {

    res.send(`
<!DOCTYPE html>

<html lang="es">

<head>

<meta charset="UTF-8">

<meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
>

<title>Key Generator</title>

<style>

* {
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;
}

body {

    margin: 0;

    min-height: 100vh;

    background:
        radial-gradient(
            circle at top,
            #24104d 0%,
            #0b0910 42%,
            #050507 100%
        );

    color: #fff;

    font-family:
        Arial,
        Helvetica,
        sans-serif;

    display: flex;

    justify-content: center;

    align-items: center;

    padding: 20px;

}

.container {

    width: 100%;

    max-width: 430px;

}

.card {

    background:
        rgba(20, 18, 28, 0.96);

    border:
        1px solid rgba(124, 77, 255, .35);

    border-radius: 24px;

    padding: 25px;

    box-shadow:
        0 0 35px rgba(124, 77, 255, .22),
        0 20px 60px rgba(0,0,0,.5);

}

.logo {

    width: 65px;

    height: 65px;

    margin:
        0 auto 14px;

    border-radius: 18px;

    background:
        linear-gradient(
            135deg,
            #7C4DFF,
            #9b72ff
        );

    display: flex;

    align-items: center;

    justify-content: center;

    font-size: 30px;

    font-weight: bold;

    box-shadow:
        0 0 25px
        rgba(124,77,255,.45);

}

h1 {

    text-align: center;

    margin: 0;

    font-size: 25px;

    letter-spacing: 2px;

}

.subtitle {

    text-align: center;

    color: #aaa5b8;

    font-size: 13px;

    margin:
        8px 0 25px;

}

label {

    display: block;

    color: #cfc9dc;

    font-size: 13px;

    margin:
        17px 0 8px;

}

input,
select {

    width: 100%;

    height: 48px;

    border:
        1px solid #302b3b;

    border-radius: 12px;

    outline: none;

    background: #121018;

    color: #fff;

    padding:
        0 14px;

    font-size: 14px;

}

input:focus,
select:focus {

    border-color: #7C4DFF;

    box-shadow:
        0 0 0 3px
        rgba(124,77,255,.12);

}

.generate {

    width: 100%;

    height: 52px;

    margin-top: 24px;

    border: 0;

    border-radius: 13px;

    background:
        linear-gradient(
            135deg,
            #7C4DFF,
            #6335e8
        );

    color: white;

    font-size: 15px;

    font-weight: bold;

    letter-spacing: .7px;

    cursor: pointer;

    box-shadow:
        0 8px 25px
        rgba(124,77,255,.28);

}

.generate:active {

    transform: scale(.98);

}

.generate:disabled {

    opacity: .6;

}

.result {

    display: none;

    margin-top: 22px;

    padding: 18px;

    background: #100e16;

    border:
        1px solid #302b3b;

    border-radius: 16px;

}

.success {

    color: #00e676;

    text-align: center;

    font-weight: bold;

    margin-bottom: 15px;

}

.data {

    margin-bottom: 12px;

}

.data-title {

    color: #9992a7;

    font-size: 11px;

    margin-bottom: 5px;

    text-transform: uppercase;

}

.data-row {

    display: flex;

    align-items: center;

    gap: 8px;

}

.data-value {

    flex: 1;

    min-width: 0;

    padding: 11px;

    background: #1b1822;

    border-radius: 9px;

    color: #fff;

    font-size: 13px;

    overflow: hidden;

    text-overflow: ellipsis;

    white-space: nowrap;

}

.copy {

    border: 0;

    background: #292432;

    color: #cfc5ff;

    border-radius: 9px;

    padding:
        10px 12px;

    cursor: pointer;

}

.copy:active {

    transform: scale(.95);

}

.expire {

    color: #ffca28;

}

.copy-all {

    width: 100%;

    height: 45px;

    margin-top: 8px;

    border:
        1px solid #7C4DFF;

    border-radius: 10px;

    background: transparent;

    color: #bba7ff;

    font-weight: bold;

    cursor: pointer;

}

.error {

    display: none;

    margin-top: 15px;

    padding: 12px;

    border-radius: 10px;

    background:
        rgba(255,82,82,.1);

    border:
        1px solid rgba(255,82,82,.3);

    color: #ff6b6b;

    text-align: center;

    font-size: 13px;

}

.footer {

    text-align: center;

    color: #625d6d;

    font-size: 10px;

    margin-top: 18px;

}

</style>

</head>

<body>

<div class="container">

<div class="card">

<div class="logo">
K
</div>

<h1>
KEY GENERATOR
</h1>

<div class="subtitle">
Generador de cuentas de acceso
</div>

<label>
Contraseña de administrador
</label>

<input
    id="admin"
    type="password"
    placeholder="Introduce la contraseña"
    autocomplete="off"
>

<label>
Duración de la cuenta
</label>

<select id="duration">

    <option value="1">
        1 hora
    </option>

    <option value="2">
        2 horas
    </option>

    <option value="6">
        6 horas
    </option>

    <option value="12">
        12 horas
    </option>

    <option value="24">
        24 horas
    </option>

    <option value="48">
        48 horas
    </option>

    <option value="72">
        3 días
    </option>

    <option value="168">
        7 días
    </option>

    <option value="720">
        30 días
    </option>

</select>

<button
    class="generate"
    id="generateButton"
    onclick="generateAccount()"
>
    GENERAR CUENTA
</button>

<div
    id="error"
    class="error"
></div>

<div
    id="result"
    class="result"
>

    <div class="success">
        ✓ CUENTA GENERADA
    </div>

    <div class="data">

        <div class="data-title">
            Usuario
        </div>

        <div class="data-row">

            <div
                id="username"
                class="data-value"
            ></div>

            <button
                class="copy"
                onclick="copyValue('username')"
            >
                COPIAR
            </button>

        </div>

    </div>

    <div class="data">

        <div class="data-title">
            Contraseña
        </div>

        <div class="data-row">

            <div
                id="password"
                class="data-value"
            ></div>

            <button
                class="copy"
                onclick="copyValue('password')"
            >
                COPIAR
            </button>

        </div>

    </div>

    <div class="data">

        <div class="data-title">
            Expira
        </div>

        <div
            id="expires"
            class="data-value expire"
        ></div>

    </div>

    <button
        class="copy-all"
        onclick="copyAll()"
    >
        COPIAR CUENTA COMPLETA
    </button>

</div>

<div class="footer">
    Authentication Server
</div>

</div>

</div>

<script>

let generatedUsername = "";

let generatedPassword = "";

async function generateAccount() {

    const admin =
        document
            .getElementById("admin")
            .value
            .trim();

    const hours =
        Number(
            document
                .getElementById("duration")
                .value
        );

    const button =
        document
            .getElementById("generateButton");

    const result =
        document
            .getElementById("result");

    const error =
        document
            .getElementById("error");

    if (!admin) {

        showError(
            "Introduce la contraseña de administrador."
        );

        return;

    }

    error.style.display = "none";

    result.style.display = "none";

    button.disabled = true;

    button.textContent =
        "GENERANDO...";

    try {

        const response =
            await fetch(
                "/generate",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({

                            admin_password:
                                admin,

                            horas:
                                hours

                        })

                }
            );

        let data;

        try {

            data =
                await response.json();

        } catch (e) {

            throw new Error(
                "El servidor devolvió una respuesta inválida."
            );

        }

        if (
            !response.ok ||
            data.status !== "ok"
        ) {

            showError(
                data.message ||
                "No se pudo generar la cuenta."
            );

            return;

        }

        generatedUsername =
            data.username;

        generatedPassword =
            data.password;

        document
            .getElementById("username")
            .textContent =
                data.username;

        document
            .getElementById("password")
            .textContent =
                data.password;

        document
            .getElementById("expires")
            .textContent =
                formatDate(
                    data.expiresAt
                );

        result.style.display =
            "block";

    } catch (errorException) {

        showError(
            errorException.message ||
            "No se pudo conectar con el servidor."
        );

    } finally {

        button.disabled =
            false;

        button.textContent =
            "GENERAR CUENTA";

    }

}

function formatDate(timestamp) {

    const date =
        new Date(timestamp);

    return date.toLocaleString(
        "es-DO",
        {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        }
    );

}

function showError(message) {

    const error =
        document
            .getElementById("error");

    error.textContent =
        message;

    error.style.display =
        "block";

}

async function copyValue(id) {

    const value =
        document
            .getElementById(id)
            .textContent;

    try {

        await navigator
            .clipboard
            .writeText(value);

        alert(
            "Copiado correctamente"
        );

    } catch (e) {

        alert(
            "No se pudo copiar"
        );

    }

}

async function copyAll() {

    if (
        !generatedUsername ||
        !generatedPassword
    ) {

        return;

    }

    const expires =
        document
            .getElementById("expires")
            .textContent;

    const text =
        "Usuario: " +
        generatedUsername +
        "\\nContraseña: " +
        generatedPassword +
        "\\nExpira: " +
        expires;

    try {

        await navigator
            .clipboard
            .writeText(text);

        alert(
            "Cuenta completa copiada"
        );

    } catch (e) {

        alert(
            "No se pudo copiar"
        );

    }

}

</script>

</body>

</html>
    `);

});

// =====================================================
// GENERAR USUARIO Y CONTRASEÑA
//
// POST /generate
//
// {
//     "admin_password": "TU_CLAVE",
//     "horas": 24
// }
//
// También acepta:
//
// {
//     "admin_password": "TU_CLAVE",
//     "minutos": 60
// }
// =====================================================

app.post("/generate", (req, res) => {

    try {

        const adminPassword =
            String(
                req.body.admin_password || ""
            );

        // Comprobar administrador

        if (
            adminPassword !==
            ADMIN_PASSWORD
        ) {

            return res.status(401).json({

                status: "error",

                message:
                    "No autorizado"

            });

        }

        let minutos =
            Number(
                req.body.minutos
            );

        // Si no mandaron minutos,
        // usar horas.

        if (
            !Number.isFinite(minutos) ||
            minutos <= 0
        ) {

            const horas =
                Number(
                    req.body.horas
                );

            if (
                Number.isFinite(horas) &&
                horas > 0
            ) {

                minutos =
                    horas * 60;

            } else {

                minutos = 60;

            }

        }

        // Máximo 30 días

        minutos =
            Math.min(
                minutos,
                30 * 24 * 60
            );

        // Generar usuario

        let username;

        do {

            username =
                "USR-" +
                randomText(8);

        } while (
            users[username]
        );

        // Generar contraseña

        const password =
            randomText(12);

        // Tiempo actual

        const createdAt =
            Date.now();

        // Tiempo de expiración

        const expiresAt =
            createdAt +
            (minutos * 60 * 1000);

        // Guardar usuario

        users[username] = {

            username:
                username,

            password:
                password,

            createdAt:
                createdAt,

            expiresAt:
                expiresAt,

            active:
                true

        };

        saveUsers();

        // Respuesta

        res.json({

            status:
                "ok",

            username:
                username,

            password:
                password,

            minutos:
                minutos,

            createdAt:
                createdAt,

            expiresAt:
                expiresAt

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({

            status:
                "error",

            message:
                "Error generando usuario"

        });

    }

});

// =====================================================
// LOGIN
//
// POST /login
//
// {
//     "username": "USR-XXXXXXXX",
//     "password": "XXXXXXXXXXXX"
// }
// =====================================================

app.post("/login", (req, res) => {

    try {

        const username =
            String(
                req.body.username || ""
            ).trim();

        const password =
            String(
                req.body.password || ""
            );

        // Comprobar datos

        if (
            !username ||
            !password
        ) {

            return res.status(400).json({

                status:
                    "error",

                message:
                    "Falta usuario o contraseña"

            });

        }

        // Buscar usuario

        const user =
            users[username];

        if (!user) {

            return res.status(401).json({

                status:
                    "error",

                message:
                    "Usuario o contraseña incorrectos"

            });

        }

        // Comprobar contraseña

        if (
            user.password !==
            password
        ) {

            return res.status(401).json({

                status:
                    "error",

                message:
                    "Usuario o contraseña incorrectos"

            });

        }

        // Comprobar si está desactivado

        if (!user.active) {

            return res.status(401).json({

                status:
                    "error",

                message:
                    "Usuario desactivado"

            });

        }

        // Comprobar expiración

        const ahora =
            Date.now();

        if (
            ahora >=
            user.expiresAt
        ) {

            user.active =
                false;

            saveUsers();

            return res.status(401).json({

                status:
                    "error",

                message:
                    "Usuario expirado"

            });

        }

        // Tiempo restante

        const segundosRestantes =
            Math.floor(
                (
                    user.expiresAt -
                    ahora
                ) / 1000
            );

        // Login correcto

        res.json({

            status:
                "ok",

            message:
                "Autenticación correcta",

            username:
                user.username,

            createdAt:
                user.createdAt,

            expiresAt:
                user.expiresAt,

            segundosRestantes:
                segundosRestantes

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({

            status:
                "error",

            message:
                "Error interno del servidor"

        });

    }

});

// =====================================================
// CONSULTAR USUARIO
// =====================================================

app.post("/check", (req, res) => {

    const adminPassword =
        String(
            req.body.admin_password || ""
        );

    if (
        adminPassword !==
        ADMIN_PASSWORD
    ) {

        return res.status(401).json({

            status:
                "error",

            message:
                "No autorizado"

        });

    }

    const username =
        String(
            req.body.username || ""
        ).trim();

    const user =
        users[username];

    if (!user) {

        return res.status(404).json({

            status:
                "error",

            message:
                "Usuario no encontrado"

        });

    }

    const ahora =
        Date.now();

    const expirado =
        ahora >=
        user.expiresAt;

    res.json({

        status:
            "ok",

        username:
            user.username,

        active:
            user.active &&
            !expirado,

        createdAt:
            user.createdAt,

        expiresAt:
            user.expiresAt,

        segundosRestantes:
            expirado
                ? 0
                : Math.floor(
                    (
                        user.expiresAt -
                        ahora
                    ) / 1000
                )

    });

});

// =====================================================
// DESACTIVAR AUTOMÁTICAMENTE USUARIOS EXPIRADOS
// =====================================================

setInterval(() => {

    const ahora =
        Date.now();

    let changed =
        false;

    for (
        const username in users
    ) {

        if (
            ahora >=
            users[username].expiresAt &&
            users[username].active
        ) {

            users[username].active =
                false;

            changed =
                true;

        }

    }

    if (changed) {

        saveUsers();

    }

}, 60 * 1000);

// =====================================================
// INICIAR SERVIDOR
// =====================================================

app.listen(
    PORT,
    "0.0.0.0",
    () => {

        console.log(
            "Servidor corriendo en puerto " +
            PORT
        );

    }
);
