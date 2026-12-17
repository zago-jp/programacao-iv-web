const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD?.trim()) {
  throw new Error('Configure ADMIN_PASSWORD antes de iniciar o servidor.');
}

const databaseDir = path.join(__dirname, "database");
const databasePath = path.join(databaseDir, "jogos.db");
const publicDir = path.join(__dirname, "public");

fs.mkdirSync(databaseDir, { recursive: true });

const db = new sqlite3.Database(databasePath, (error) => {
  if (error) {
    console.error("Erro ao conectar no SQLite:", error.message);
    process.exit(1);
  }
});

db.serialize(() => {
  // A tabela é criada automaticamente na primeira execução do projeto.
  db.run(`
    CREATE TABLE IF NOT EXISTS jogos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      genero TEXT NOT NULL,
      qualidade INTEGER NOT NULL,
      dificuldade INTEGER NOT NULL,
      comentario TEXT
    )
  `);
});

app.use(express.json());
app.use(express.static(publicDir));

function requireAdmin(req, res, next) {
  // Segurança simples para projeto acadêmico: senha fixa enviada no cabeçalho.
  const password = req.header("x-admin-password");

  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ erro: "Senha de administrador inválida." });
  }

  return next();
}

function normalizeGamePayload(body = {}) {
  const payload = body && typeof body === "object" ? body : {};

  // Normalizar evita salvar espaços extras e converte notas para número.
  const nome = String(payload.nome ?? "").trim();
  const genero = String(payload.genero ?? "").trim();
  const comentario = String(payload.comentario ?? "").trim();
  const qualidadeRaw = payload.qualidade;
  const dificuldadeRaw = payload.dificuldade;
  const qualidade = Number(qualidadeRaw);
  const dificuldade = Number(dificuldadeRaw);

  return {
    nome,
    genero,
    qualidade,
    dificuldade,
    comentario,
    qualidadeRaw,
    dificuldadeRaw
  };
}

function isEmptyValue(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function isValidScore(rawValue, numericValue) {
  return (
    !isEmptyValue(rawValue) &&
    Number.isInteger(numericValue) &&
    numericValue >= 0 &&
    numericValue <= 11
  );
}

function validateGamePayload(game) {
  if (!game.nome || !game.genero) {
    return "Preencha nome e gênero corretamente";
  }

  if (
    !isValidScore(game.qualidadeRaw, game.qualidade) ||
    !isValidScore(game.dificuldadeRaw, game.dificuldade)
  ) {
    return "Notas devem ser inteiras entre 0 e 11";
  }

  return null;
}

app.get("/jogos", (req, res) => {
  // Extra: a galeria já vem ordenada pela melhor qualidade.
  db.all("SELECT * FROM jogos ORDER BY qualidade DESC, nome ASC", [], (error, rows) => {
    if (error) {
      return res.status(500).json({ erro: "Erro ao listar jogos." });
    }

    return res.json(rows);
  });
});

app.post("/admin/login", requireAdmin, (req, res) => {
  res.json({ autorizado: true });
});

app.post("/jogos", requireAdmin, (req, res) => {
  console.log("POST /jogos body:", req.body);

  const game = normalizeGamePayload(req.body);
  const validationError = validateGamePayload(game);

  if (validationError) {
    return res.status(400).json({ erro: validationError });
  }

  const sql = `
    INSERT INTO jogos (nome, genero, qualidade, dificuldade, comentario)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(
    sql,
    [game.nome, game.genero, game.qualidade, game.dificuldade, game.comentario],
    function insertGame(error) {
      if (error) {
        return res.status(500).json({ erro: "Erro ao adicionar jogo." });
      }

      return res.status(201).json({
        id: this.lastID,
        nome: game.nome,
        genero: game.genero,
        qualidade: game.qualidade,
        dificuldade: game.dificuldade,
        comentario: game.comentario
      });
    }
  );
});

app.put("/jogos/:id", requireAdmin, (req, res) => {
  console.log("PUT /jogos/:id body:", req.body);

  const id = Number(req.params.id);
  const game = normalizeGamePayload(req.body);
  const validationError = validateGamePayload(game);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ erro: "ID inválido." });
  }

  if (validationError) {
    return res.status(400).json({ erro: validationError });
  }

  const sql = `
    UPDATE jogos
    SET nome = ?, genero = ?, qualidade = ?, dificuldade = ?, comentario = ?
    WHERE id = ?
  `;

  db.run(
    sql,
    [game.nome, game.genero, game.qualidade, game.dificuldade, game.comentario, id],
    function updateGame(error) {
      if (error) {
        return res.status(500).json({ erro: "Erro ao editar jogo." });
      }

      if (this.changes === 0) {
        return res.status(404).json({ erro: "Jogo não encontrado." });
      }

      return res.json({
        id,
        nome: game.nome,
        genero: game.genero,
        qualidade: game.qualidade,
        dificuldade: game.dificuldade,
        comentario: game.comentario
      });
    }
  );
});

app.delete("/jogos/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ erro: "ID inválido." });
  }

  db.run("DELETE FROM jogos WHERE id = ?", [id], function deleteGame(error) {
    if (error) {
      return res.status(500).json({ erro: "Erro ao excluir jogo." });
    }

    if (this.changes === 0) {
      return res.status(404).json({ erro: "Jogo não encontrado." });
    }

    return res.status(204).send();
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

process.on("SIGINT", () => {
  db.close(() => {
    process.exit(0);
  });
});
