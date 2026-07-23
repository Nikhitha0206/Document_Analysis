import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

export const analyzePdf = async (file: File) => {
  const formData = new FormData();
  formData.append("pdf", file);

  const response = await axios.post(`${API_BASE_URL}/analyze`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};
export const askPdfQuestion = async (documentId: string, question: string) => {
  const response = await axios.post(`${API_BASE_URL}/chat`, {
    documentId,
    question,
  });

  return response.data;
};