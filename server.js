// server.js - Backend para upload ao Google Drive usando Service Account

const express = require("express");
const multer = require("multer");
const { google } = require("googleapis");
const fs = require("fs");
const cors = require("cors");

const app = express();
app.use(cors());

// === CONFIGURAÇÃO DO UPLOAD DE ARQUIVOS LOCALMENTE ===
const upload = multer({ dest: "uploads/" });

// === CONFIGURAÇÃO DO GOOGLE DRIVE ===
const KEYFILEPATH = "festadriveupload-0c3e06373945"; // nome do arquivo que você baixou
const SCOPES = ["https://www.googleapis.com/auth/drive.file"];

const auth = new google.auth.GoogleAuth({
  keyFile: KEYFILEPATH,
  scopes: SCOPES,
});

const driveService = google.drive({ version: "v3", auth });

// === ID da pasta do drive onde os arquivos serão salvos ===
const FOLDER_ID = "1SoHr9vUfVxF4EA5ZHl8kJ-kaLGpPiQlE";

// === ENDPOINT DE UPLOAD ===
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "Nenhum arquivo enviado" });
    }

    const fileMetadata = {
      name: file.originalname,
      parents: [FOLDER_ID],
    };

    const media = {
      mimeType: file.mimetype,
      body: fs.createReadStream(file.path),
    };

    const response = await driveService.files.create({
      resource: fileMetadata,
      media: media,
      fields: "id",
    });

    fs.unlinkSync(file.path); // remove arquivo temporário

    res.json({
      message: "Upload concluído com sucesso!",
      fileId: response.data.id,
    });
  } catch (error) {
    console.error("Erro ao enviar:", error);
    res.status(500).json({ error: "Erro no upload" });
  }
});

// === INICIAR O SERVIDOR ===
app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});
