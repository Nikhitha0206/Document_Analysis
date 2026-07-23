const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { extractPdfText } = require("../services/pdfService");
const { analyzeWithAI } = require("../services/aiService");
const {
  indexDocumentForChat,
  askDocumentQuestion,
} = require("../services/ragService");
const router = express.Router();
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed."));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

router.post("/analyze", (req, res) => {
  upload.single("pdf")(req, res, async (uploadError) => {
    let uploadedFilePath;

    try {
      if (uploadError) {
        return res.status(400).json({
          success: false,
          message: uploadError.message || "PDF upload failed.",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please upload a PDF file first.",
        });
      }

      uploadedFilePath = req.file.path;

      console.log("Uploaded file:", req.file.originalname);
      console.log("File path:", uploadedFilePath);

      const pdfData = await extractPdfText(uploadedFilePath);

console.log("Text extracted successfully. Sending to AI...");

const aiResult = await analyzeWithAI(pdfData.text);

console.log("Creating RAG index for chatbot...");

const ragData = await indexDocumentForChat(
  pdfData.text,
  req.file.originalname
);

return res.json({
  success: true,
  message: "PDF analyzed successfully.",
  documentId: ragData.documentId,
  chunkCount: ragData.chunkCount,
  fileInfo: {
    fileName: req.file.originalname,
    pages: pdfData.pages,
    wordCount: pdfData.wordCount,
    readingTime: pdfData.readingTime,
  },
  analysis: aiResult.analysis,
  faqs: aiResult.faqs,
  mermaidDiagrams: aiResult.mermaidDiagrams,
});    } catch (error) {
      console.error("Analyze error:", error);

      return res.status(500).json({
        success: false,
        message:
          error.message || "Something went wrong while analyzing the PDF.",
      });
    } finally {
      if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
        fs.unlinkSync(uploadedFilePath);
      }
    }
  });
});
router.post("/chat", async (req, res) => {
  try {
    const { documentId, question } = req.body || {};

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "documentId is required.",
      });
    }

    if (!question) {
      return res.status(400).json({
        success: false,
        message: "Question is required.",
      });
    }

    const chatResult = await askDocumentQuestion({
      documentId,
      question,
    });

    return res.json({
      success: true,
      answer: chatResult.answer,
      sources: chatResult.sources,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong while chatting with PDF.",
    });
  }
});
module.exports = router;