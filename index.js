const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const { Rcon } = require("rcon-client");

const app = express();
app.use(express.json());

const allowedOrigin = process.env.ALLOWED_ORIGIN;

app.use(
  cors({
    origin: function (origin, cb) {
      if (!origin) return cb(null, true);
      if (origin === allowedOrigin) return cb(null, true);
      return cb(new Error("CORS blocked"), false);
    },
    methods: ["POST", "GET"],
    allowedHeaders: ["Content-Type"]
  })
);

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false
});

function isValidNickname(nick) {
  return typeof nick === "string" && /^[A-Za-z0-9_]{3,16}$/.test(nick);
}

app.get("/", (req, res) => {
  res.json({ ok: true, service: "whitelist-api" });
});

app.post("/api/whitelist", limiter, async (req, res) => {
  try {
    const nickname = (req.body?.nickname  "").trim();

    if (!isValidNickname(nickname)) {
      return res.status(400).json({
        ok: false,
        error: "Ник должен быть 3-16 символов: A-Z a-z 0-9 _"
      });
    }

    const rcon = await Rcon.connect({
      host: process.env.RCON_HOST,
      port: Number(process.env.RCON_PORT  25585),
      password: process.env.RCON_PASSWORD
    });

    const out = await rcon.send(whitelist add ${nickname});
    await rcon.end();

    return res.json({ ok: true, message: out  "Добавлено" });
  } catch (e) {
    return res.status(500).json({
      ok: false,
      error: "Ошибка сервера/подключения к RCON",
      details: String(e?.message  e)
    });
  }
});

app.listen(process.env.PORT  3000, () => {
  console.log("Listening on", process.env.PORT  3000);
});
