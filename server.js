const express = require("express");
const fs = require("fs");

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

const ADMIN_PASSWORD =
    process.env.ADMIN_PASSWORD || "CAMBIA-ESTA-CLAVE";

const DATABASE_FILE = "./users.json";

// =====================================================
// CARGAR BASE DE DATOS
// =====================================================

let users = {};

if (fs.existsSync(DATABASE_FILE)) {
    try {
        users = JSON.parse(
            fs.readFileSync(DATABASE_FILE, "utf8")
        );
    } catch (error) {
        console.log("Error leyendo users.json");
        users = {};
    }
}

// =====================================================
// GUARDAR BASE DE DATOS
// =====================================================

function saveUsers() {
    fs.writeFileSync(
        DATABASE_FILE,
        JSON.stringify(users, null, 2)
    );
}

// =====================================================
// TEXTO ALEATORIO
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
// INICIO
// =====================================================

app.get("/", (req, res) => {

    res.json({
        status: "online",
        message: "Servidor de autenticación funcionando"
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

<title>KEY GENERATOR</title>

<style>

* {
    box-sizing: border-box;
}

body {

    margin: 0;

    min-height: 100vh;

    background:
        radial-gradient(
            circle at top,
            #25104d 0%,
            #0c0912 45%,
            #050507 100%
        );

    color: white;

    font-family:
        Arial,
        sans-serif;

    display: flex;

    align-items: center;

    justify-content: center;

    padding: 20px;

}

.container {

    width: 100%;
    max-width: 440px;

}

.card {

    background: #14121b;

    border:
        1px solid
        rgba(124,77,255,.4);

    border-radius: 24px;

    padding: 25px;

    box-shadow:
        0 0 40px
        rgba(124,77,255,.25);

}

.logo {

    width: 65px;
    height: 65px;

    margin:
        0 auto 15px;

    border-radius: 18px;

    background:
        linear-gradient(
            135deg,
            #7C4DFF,
            #6335e8
        );

    display: flex;

    justify-content: center;
    align-items: center;

    font-size: 30px;
    font-weight: bold;

}

h1 {

    text-align: center;

    margin: 0;

    font-size: 24px;

    letter-spacing: 2px;

}

.subtitle {

    text-align: center;

    color: #aaa;

    font-size: 13px;

    margin:
        8px 0 25px;

}

label {

    display: block;

    color: #cfc9dc;

    font-size: 13px;

    margin:
        15px 0 7px;

}

input,
select {

    width: 100%;

    height: 48px;

    background: #0f0d14;

    border:
        1px solid
        #302b3b;

    border-radius: 12px;

    color: white;

    padding:
        0 14px;

    outline: none;

    font-size: 14px;

}

input:focus,
select:focus {

    border-color:
        #7C4DFF;

}

button {

    cursor: pointer;

}

.generate {

    width: 100%;

    height: 52px;

    margin-top: 24px;

    border: none;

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

}

.generate:disabled {

    opacity: .6;

}

.result {

    display: none;

    margin-top: 22px;

    padding: 18px;

    background: #0f0d14;

    border:
        1px solid
        #302b3b;

    border-radius: 16px;

}

.success {

    text-align: center;

    color: #00e676;

    font-weight: bold;

    margin-bottom: 18px;

}

.data {

    margin-bottom: 14px;

}

.title {

    color: #999;

    font-size: 11px;

    margin-bottom: 6px;

    text-transform: uppercase;

}

.row {

    display: flex;

    gap: 7px;

}

.value {

    flex: 1;

    min-width: 0;

    background: #1c1923;

    border-radius: 9px;

    padding: 12px;

    font-size: 13px;

    overflow: hidden;

    white-space: nowrap;

    text-overflow: ellipsis;

}

.copy {

    border: none;

    border-radius: 9px;

    padding:
        0 12px;

    background: #292431;

    color: #cfc3ff;

}

.expire {

    color: #ffca28;

}

.copyAll {

    width: 100%;

    height: 45px;

    margin-top: 5px;

    border:
        1px solid
        #7C4DFF;

    border-radius: 10px;

    background: transparent;

    color: #bdaeff;

    font-weight: bold;

}

.error {

    display: none;

    margin-top: 15px;

    padding: 12px;

    background:
        rgba(255,82,82,.1);

    border:
        1px solid
        rgba(255,82,82,.3);

    border-radius: 10px;

    color: #ff6b6b;

    text-align: center;

    font-size: 13px;

}

.footer {

    text-align: center;

    color: #666;

    font-size: 10px;

    margin-top: 18px;

}

</style>

</head>

<body>

<div class="container">

<div class="card">

<div class="logo">K</div>

<h1>KEY GENERATOR</h1>

<div class="subtitle">
Generador de Usuario, Contraseña y UID
</div>

<label>
Contraseña de administrador
</label>

<input
    id="admin"
    type="password"
    placeholder="Contraseña de administrador"
>

<label>
Duración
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

        <div class="title">
            Usuario
        </div>

        <div class="row">

            <div
                id="username"
                class="value"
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

        <div class="title">
            Contraseña
        </div>

        <div class="row">

            <div
                id="password"
                class="value"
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

        <div class="title">
            UID
        </div>

        <div class="row">

            <div
                id="uid"
                class="value"
            ></div>

            <button
                class="copy"
                onclick="copyValue('uid')"
            >
                COPIAR
            </button>

        </div>

    </div>

    <div class="data">

        <div class="title">
            Expira
        </div>

        <div
            id="expires"
            class="value expire"
        ></div>

    </div>

    <button
        class="copyAll"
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
let generatedUid = "";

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
            "Escribe la contraseña de administrador."
        );

        return;

    }

    error.style.display = "none";
    result.style.display = "none";

    button.disabled = true;
    button.textContent = "GENERANDO...";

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

        const data =
            await response.json();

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

        generatedUid =
            data.uid;

        document
            .getElementById("username")
            .textContent =
                data.username;

        document
            .getElementById("password")
            .textContent =
                data.password;

        document
            .getElementById("uid")
            .textContent =
                data.uid;

        document
            .getElementById("expires")
            .textContent =
                formatDate(
                    data.expiresAt
                );

        result.style.display =
            "block";

    } catch (error) {

        showError(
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

    return new Date(timestamp)
        .toLocaleString(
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

        alert("Copiado");

    } catch (e) {

        alert("No se pudo copiar");

    }

}

async function copyAll() {

    if (
        !generatedUsername ||
        !generatedPassword ||
        !generatedUid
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
        "\\nUID: " +
        generatedUid +
        "\\nExpira: " +
        expires;

    try {

        await navigator
            .clipboard
            .writeText(text);

        alert("Cuenta completa copiada");

    } catch (e) {

        alert("No se pudo copiar");

    }

}

</script>

</body>

</html>
    `);

});

// =====================================================
// GENERAR CUENTA
// =====================================================

app.post("/generate", (req, res) => {

    try {

        const adminPassword =
            String(
                req.body.admin_password || ""
            );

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

        // Usuario

        let username;

        do {

            username =
                "USR-" +
                randomText(8);

        } while (
            users[username]
        );

        // Contraseña

        const password =
            randomText(12);

        // UID

        let uid;

        do {

            uid =
                "UID-" +
                randomText(12);

        } while (
            Object.values(users)
                .some(user => user.uid === uid)
        );

        // Tiempo

        const createdAt =
            Date.now();

        const expiresAt =
            createdAt +
            (
                minutos *
                60 *
                1000
            );

        // Guardar

        users[username] = {

            username:
                username,

            password:
                password,

            uid:
                uid,

            createdAt:
                createdAt,

            expiresAt:
                expiresAt,

            active:
                true

        };

        saveUsers();

        res.json({

            status:
                "ok",

            username:
                username,

            password:
                password,

            uid:
                uid,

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
// LOGIN DEL APK
//
// FORMATO QUE USA TU C++:
//
// /login?user=XXX&pass=YYY&uid=ZZZ
// =====================================================

app.get("/login", (req, res) => {

    try {

        const username =
            String(
                req.query.user || ""
            ).trim();

        const password =
            String(
                req.query.pass || ""
            );

        const uid =
            String(
                req.query.uid || ""
            ).trim();

        // Faltan datos

        if (
            !username ||
            !password ||
            !uid
        ) {

            return res
                .status(401)
                .send(
                    "Usuário e/ou senha incorreta!"
                );

        }

        // Buscar usuario

        const user =
            users[username];

        if (!user) {

            return res
                .status(401)
                .send(
                    "Usuário e/ou senha incorreta!"
                );

        }

        // Contraseña

        if (
            user.password !==
            password
        ) {

            return res
                .status(401)
                .send(
                    "Usuário e/ou senha incorreta!"
                );

        }

        // UID

        if (
            user.uid !==
            uid
        ) {

            return res
                .status(401)
                .send(
                    "Usuário e/ou senha incorreta!"
                );

        }

        // Cuenta desactivada

        if (!user.active) {

            return res
                .status(401)
                .send(
                    "Usuário e/ou senha incorreta!"
                );

        }

        // Expiración

        const ahora =
            Date.now();

        if (
            ahora >=
            user.expiresAt
        ) {

            user.active =
                false;

            saveUsers();

            return res
                .status(401)
                .send(
                    "Usuário e/ou senha incorreta!"
                );

        }

        // =================================================
        // LOGIN CORRECTO
        //
        // TU C++ BUSCA EL UID EN LA RESPUESTA.
        // POR ESO LO DEVOLVEMOS.
        // =================================================

        return res.send(
            user.uid
        );

    } catch (error) {

        console.error(error);

        return res
            .status(500)
            .send(
                "Erro interno do servidor"
            );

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

        password:
            user.password,

        uid:
            user.uid,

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
// DESACTIVAR EXPIRADOS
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
