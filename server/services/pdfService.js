const fs = require("fs");
const pdfParse = require("pdf-parse");

const cleanText = (text) => {
  return text
    .replace(/\s+/g, " ")
    .replace(/[^\S\r\n]+/g, " ")
    .trim();
};

const getReadingTime = (wordCount) => {
  const wordsPerMinute = 200;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  return `${minutes} min read`;
};

const extractPdfText = async (filePath) => {
  const pdfBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(pdfBuffer);

  const cleanedText = cleanText(data.text || "");
  const wordCount = cleanedText.split(/\s+/).filter(Boolean).length;

  if (!cleanedText) {
    throw new Error("Unable to extract readable text from this PDF.");
  }

  return {
    text: cleanedText,
    pages: data.numpages || 0,
    wordCount,
    readingTime: getReadingTime(wordCount),
  };
};

module.exports = {
  extractPdfText,
};