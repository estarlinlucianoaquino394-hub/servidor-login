const express = require("express");
const fs = require("fs");

const app = express();
app.use(express.json());

// =====================================================
// CONFIGURACIÓN
// =====================================================

const PORT = process.env.PORT || 3000;

// Cambia esta contraseña.
// Es necesaria para poder generar usuarios.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "CAMBIA-ESTA-CLAVE";

// Archivo donde guardamos los usuarios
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
        console.log("No se pudo leer users.json. Se iniciará vacío.");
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
            Math.floor(Math.random() * characters.length)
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
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>Generador de cuentas</title>

<style>

* {
    box-sizing: border-box;
}

body {
    margin: 0;
    min-height: 100vh;
    background: #0b0b0f;
    color: white;
    font-family: Arial, sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
}

.container {
    width: 92%;
    max-width: 420px;
    background: #15151c;
    padding: 25px;
    border-radius: 18px;
    box-shadow: 0 0 30px rgba(124, 77, 255, 0.25);
}

h1 {
    text-align: center;
    color: #7C4DFF;
    margin-bottom: 25px;
}

label {
    display: block;
    margin-top: 15px;
    margin-bottom: 7px;
}

input,
select {
    width: 100%;
    padding: 13px;
    border: none;
    border-radius: 10px;
    background: #24242d;
    color: white;
    outline: none;
}

button {
    width: 100%;
    padding: 14px;
    margin-top: 22px;
    border: none;
    border-radius: 10px;
    background: #7C4DFF;
    color: white;
    font-size: 16px;
    font-weight: bold;
}

button:active {
    transform: scale(0.98);
}

.result {
    margin-top: 20px;
    padding: 15px;
    background: #20202a;
    border-radius: 10px;
    display: none;
}

.row {
    margin: 10px 0;
    word-break: break-all;
}

.success {
    color: #00e676;
}

.error {
    color: #ff5252;
}

</style>
</head>

<body>

<div class="container">

<h1>GENERADOR</h1>

<label>Contraseña de administrador</label>

<input
    id="admin"
    type="password"
    placeholder="Contraseña"
>

<label>Duración</label>

<select id="duration">

    <option value="1">1 hora</option>

    <option value="6">6 horas</option>

    <option value="12">12 horas</option>

    <option value="24">24 horas</option>

    <option value="72">3 días</option>

    <option value="168">7 días</option>

    <option value="720">30 días</option>

</select>

<button onclick="generate()">
    GENERAR CUENTA
</button>

<div id="result" class="result">

    <div class="row">
        Usuario:
        <strong id="username"></strong>
    </div>

    <div class="row">
        Contraseña:
        <strong id="password"></strong>
    </div>

    <div class="row">
        Expira:
        <strong id="expires"></strong>
    </div>

</div>

</div>

<script>

async function generate() {

    const admin =
        document.getElementById("admin").value;

    const hours =
        Number(
            document.getElementById("duration").value
        );

    const result =
        document.getElementById("result");

    if (!admin) {

        alert("Escribe la contraseña de administrador");

        return;

    }

    try {

        const response = await fetch("/generate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                admin_password: admin,

                horas: hours

            })

        });

        const data =
            await response.json();

        if (data.status !== "ok") {

            result.style.display = "block";

            result.innerHTML =
                '<div class="error">' +
                data.message +
                '</div>';

            return;

        }

        document.getElementById("username")
            .textContent = data.username;

        document.getElementById("password")
            .textContent = data.password;

        document.getElementById("expires")
            .textContent =
            new Date(data.expiresAt)
            .toLocaleString();

        result.style.display = "block";

    } catch (error) {

        result.style.display = "block";

        result.innerHTML =
            '<div class="error">' +
            'No se pudo conectar con el servidor' +
            '</div>';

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
// Ejemplo:
//
// POST /generate
//
// {
//   "admin_password": "TU_CLAVE",
//   "horas": 24
// }
//
// También puedes usar:
//
// {
//   "admin_password": "TU_CLAVE",
//   "minutos": 60
// }
// =====================================================

app.post("/generate", (req, res) => {

    try {

        const adminPassword =
            String(req.body.admin_password || "");

        // Comprobar administrador
        if (adminPassword !== ADMIN_PASSWORD) {

            return res.status(401).json({
                status: "error",
                message: "No autorizado"
            });

        }

        let minutos = Number(req.body.minutos);

        // Si no mandaron minutos, usar horas
        if (!Number.isFinite(minutos) || minutos <= 0) {

            const horas = Number(req.body.horas);

            if (Number.isFinite(horas) && horas > 0) {
                minutos = horas * 60;
            } else {
                minutos = 60;
            }

        }

        // Máximo 30 días
        minutos = Math.min(
            minutos,
            30 * 24 * 60
        );

        // Generar usuario
        let username;

        do {

            username = "USR-" + randomText(8);

        } while (users[username]);

        // Generar contraseña
        const password = randomText(12);

        // Tiempo actual
        const createdAt = Date.now();

        // Tiempo de expiración
        const expiresAt =
            createdAt + (minutos * 60 * 1000);

        // Guardar usuario
        users[username] = {

            username: username,

            password: password,

            createdAt: createdAt,

            expiresAt: expiresAt,

            active: true

        };

        saveUsers();

        // Respuesta
        res.json({

            status: "ok",

            username: username,

            password: password,

            minutos: minutos,

            createdAt: createdAt,

            expiresAt: expiresAt

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({

            status: "error",

            message: "Error generando usuario"

        });

    }

});

// =====================================================
// LOGIN
//
// POST /login
//
// {
//   "username": "USR-XXXXXXXX",
//   "password": "XXXXXXXXXXXX"
// }
// =====================================================

app.post("/login", (req, res) => {

    try {

        const username =
            String(req.body.username || "").trim();

        const password =
            String(req.body.password || "");

        // Comprobar datos
        if (!username || !password) {

            return res.status(400).json({

                status: "error",

                message: "Falta usuario o contraseña"

            });

        }

        // Buscar usuario
        const user = users[username];

        if (!user) {

            return res.status(401).json({

                status: "error",

                message: "Usuario o contraseña incorrectos"

            });

        }

        // Comprobar contraseña
        if (user.password !== password) {

            return res.status(401).json({

                status: "error",

                message: "Usuario o contraseña incorrectos"

            });

        }

        // Comprobar si está desactivado
        if (!user.active) {

            return res.status(401).json({

                status: "error",

                message: "Usuario desactivado"

            });

        }

        // Comprobar expiración
        const ahora = Date.now();

        if (ahora >= user.expiresAt) {

            user.active = false;

            saveUsers();

            return res.status(401).json({

                status: "error",

                message: "Usuario expirado"

            });

        }

        // Tiempo restante
        const segundosRestantes =
            Math.floor(
                (user.expiresAt - ahora) / 1000
            );

        // Login correcto
        res.json({

            status: "ok",

            message: "Autenticación correcta",

            username: user.username,

            createdAt: user.createdAt,

            expiresAt: user.expiresAt,

            segundosRestantes: segundosRestantes

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({

            status: "error",

            message: "Error interno del servidor"

        });

    }

});

// =====================================================
// CONSULTAR USUARIO
// =====================================================

app.post("/check", (req, res) => {

    const adminPassword =
        String(req.body.admin_password || "");

    if (adminPassword !== ADMIN_PASSWORD) {

        return res.status(401).json({

            status: "error",

            message: "No autorizado"

        });

    }

    const username =
        String(req.body.username || "").trim();

    const user = users[username];

    if (!user) {

        return res.status(404).json({

            status: "error",

            message: "Usuario no encontrado"

        });

    }

    const ahora = Date.now();

    const expirado =
        ahora >= user.expiresAt;

    res.json({

        status: "ok",

        username: user.username,

        active: user.active && !expirado,

        createdAt: user.createdAt,

        expiresAt: user.expiresAt,

        segundosRestantes: expirado
            ? 0
            : Math.floor(
                (user.expiresAt - ahora) / 1000
            )

    });

});

// =====================================================
// ELIMINAR USUARIOS EXPIRADOS
// =====================================================

setInterval(() => {

    const ahora = Date.now();

    let changed = false;

    for (const username in users) {

        if (ahora >= users[username].expiresAt) {

            users[username].active = false;

            changed = true;

        }

    }

    if (changed) {
        saveUsers();
    }

}, 60 * 1000);

// =====================================================
// INICIAR SERVIDOR
// =====================================================

app.listen(PORT, "0.0.0.0", () => {

    console.log(
        `Servidor corriendo en puerto ${PORT}`
    );

});
