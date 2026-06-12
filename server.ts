import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// High limits for handling base64 images uploads
app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ limit: '30mb', extended: true }));

// Initialize GoogleGenAI client (Server-side ONLY)
// Standard requirement: User-Agent set to 'aistudio-build'
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Real AI features will fallback to high-fidelity mocks.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// API Endpoint: Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    time: new Date().toISOString()
  });
});

// Helper for sending prompt with optional image to Gemini
async function runGeminiPrompt(
  prompt: string, 
  systemInstruction?: string, 
  responseMimeType?: string, 
  responseSchema?: any,
  imagePayload?: { data: string; mimeType: string } | null
) {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error("Gemini API Client is not initialized (missing API Key).");
  }

  const contents: any[] = [];
  
  if (imagePayload) {
    contents.push({
      inlineData: {
        data: imagePayload.data,
        mimeType: imagePayload.mimeType
      }
    });
  }

  contents.push(prompt);

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents,
    config: {
      systemInstruction,
      responseMimeType,
      responseSchema,
      temperature: 0.2, // low temp for grading consistency
    }
  });

  return response.text;
}

// API Endpoint: Extract/segment Question Paper
app.post("/api/subjective/parse-paper", async (req, res) => {
  try {
    const { paperText, image } = req.body; // image { data: 'base64', mimeType: 'image/png' }
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(200).json({
        mock: true,
        questions: [
          { id: "1", questionText: "Explain photosynthesis and identify the light-dependent reactions.", maxMarks: 5 },
          { id: "2", questionText: "Compare DNA and RNA structure in cellular organisms.", maxMarks: 5 }
        ]
      });
    }

    const systemInstruction = "You are an expert exam analyzer. Your job is to extract questions from the provided exam document.";
    
    const prompt = `Please analyze this Question Paper document. Identify each individual question, its sequential number (e.g. "1", "2a", "2b"), the text prompt, and maximum marks allocated.
    Return a list of questions in the structured JSON format required.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        questions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "Normalized unique short identifier like '1', '2a', '2b'" },
              questionText: { type: Type.STRING, description: "Full text prompt of the question" },
              maxMarks: { type: Type.NUMBER, description: "Assigned max score / points for this question" }
            },
            required: ["id", "questionText", "maxMarks"]
          }
        }
      },
      required: ["questions"]
    };

    const resultText = await runGeminiPrompt(
      prompt,
      systemInstruction,
      "application/json",
      responseSchema,
      image ? { data: image.data, mimeType: image.mimeType } : null
    );

    const data = JSON.parse(resultText || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Parse paper error:", error);
    res.status(500).json({ error: error.message });
  }
});

// API Endpoint: Map Rubric Criteria with questions
app.post("/api/subjective/parse-rubric", async (req, res) => {
  try {
    const { questions, rubricText, modelAnswerText } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      // Return simple mock mapped criteria
      const mapped = questions.map((q: any) => ({
        ...q,
        criteria: [
          { id: `C_${q.id}_1`, description: `Demonstrates basic understanding of ${q.questionText.slice(0,15)}`, marks: q.maxMarks * 0.5 },
          { id: `C_${q.id}_2`, description: `Details accurate biological mechanisms and parameters`, marks: q.maxMarks * 0.5 }
        ],
        modelAnswer: modelAnswerText || `Ideal response for: ${q.questionText}`
      }));
      return res.json({ questions: mapped });
    }

    const systemInstruction = `You are an expert curriculum examiner. You map textual evaluation rubrics (marking schemes) and sample answers onto a structured list of questions.`;
    
    const prompt = `Here are the active questions:
    ${JSON.stringify(questions, null, 2)}
    
    Here is the marking scheme/rubric described by the teacher:
    ${rubricText}
    
    Here is the ideal model answer feedback provided:
    ${modelAnswerText}
    
    For each question, map relevant score criteria. Break down the marks for each question into individual rubric components with unique short codes (like 'C1', 'C2', 'C3' etc.). Ensure the sum of criteria marks equals the question's 'maxMarks'. Also link the relevant part of the model answer. Return the fully populated question list in the designated JSON structure.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        questions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              questionText: { type: Type.STRING },
              maxMarks: { type: Type.NUMBER },
              modelAnswer: { type: Type.STRING, description: "A high-quality master response matching the rubric criteria" },
              criteria: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Unique sequential ID for this rubric item, e.g. 'C1', 'C2'" },
                    description: { type: Type.STRING, description: "Specific grading parameter item, e.g. 'Correctly defines genotype'" },
                    marks: { type: Type.NUMBER, description: "Maximum score allocated to this specific criterion" }
                  },
                  required: ["id", "description", "marks"]
                }
              }
            },
            required: ["id", "questionText", "maxMarks", "criteria", "modelAnswer"]
          }
        }
      },
      required: ["questions"]
    };

    const resultText = await runGeminiPrompt(prompt, systemInstruction, "application/json", responseSchema);
    const data = JSON.parse(resultText || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Parse rubric error:", error);
    res.status(500).json({ error: error.message });
  }
});

// API Endpoint: Perform rigorous subjective grading
app.post("/api/subjective/evaluate", async (req, res) => {
  try {
    const { question, studentText, config, studentName } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Missing API key on the server. Please insert your key in Settings." });
    }

    const systemInstruction = `You are a meticulous academic validator. You receive a question, its criteria, an ideal model response, and a student's submission. You score the submission based solely on the rubric criteria provided, awarding partial credit fairly. 
    Be objective and impartial. If the config states 'strictness: strict', require precise terminology. If 'strictness: lenient', accept broad conceptual synonyms. Always quote exact excerpts from the answers to justify why a criterion was met ('matched') or why it was missing/unfulfilled ('missing'). If the answer is blank, illegible or entirely off-topic, set flagged_for_review = true with a reasonable justification.`;

    const prompt = `Analyze this student answer:
    Student Name: ${config.anonymousGrading ? "ANONYMOUS_STUDENT" : (studentName || "Student")}
    Answer text to evaluate:
    """
    ${studentText}
    """
    
    Against Question Specifications:
    Question: "${question.questionText}"
    Max Marks: ${question.maxMarks}
    Model Answer: "${question.modelAnswer}"
    
    Rubric Criteria items to verify:
    ${JSON.stringify(question.criteria, null, 2)}
    
    Config Details:
    Strictness context: ${config.strictness}
    Partial credit enabled: ${config.partialCredit}
    Language: ${config.language}
    
    Return exactly structured evaluation. Highlight the exact snippets/excerpts in 'annotations' where a criterion is matched, or detail if it's missing. Marks awarded cannot exceed max marks.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        student_id: { type: Type.STRING },
        question_id: { type: Type.STRING },
        max_marks: { type: Type.NUMBER },
        marks_awarded: { type: Type.NUMBER },
        transcription_confidence: { type: Type.NUMBER },
        evaluation_confidence: { type: Type.NUMBER },
        matched_criteria: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              description: { type: Type.STRING },
              marks: { type: Type.NUMBER }
            },
            required: ["id", "description", "marks"]
          }
        },
        missing_criteria: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              description: { type: Type.STRING },
              marks: { type: Type.NUMBER }
            },
            required: ["id", "description", "marks"]
          }
        },
        annotations: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              criterion_id: { type: Type.STRING },
              answer_excerpt: { type: Type.STRING, description: "Exact quote block from the student's answer text, or null if missing" },
              type: { type: Type.STRING, description: "Must be 'matched' or 'missing'" },
              note: { type: Type.STRING }
            },
            required: ["criterion_id", "type"]
          }
        },
        feedback: { type: Type.STRING, description: "Highly constructive, actionable 2-sentence feedback centered specifically on this student's response" },
        flagged_for_review: { type: Type.BOOLEAN },
        flag_reason: { type: Type.STRING, description: "Optional. Null if not flagged" }
      },
      required: [
        "max_marks", 
        "marks_awarded", 
        "transcription_confidence", 
        "evaluation_confidence", 
        "matched_criteria", 
        "missing_criteria", 
        "annotations", 
        "feedback", 
        "flagged_for_review"
      ]
    };

    const resultText = await runGeminiPrompt(prompt, systemInstruction, "application/json", responseSchema);
    const data = JSON.parse(resultText || "{}");
    data.question_id = question.id; // ensure correct routing
    res.json(data);
  } catch (error: any) {
    console.error("Evaluation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// API Endpoint: Parse scanned handwritten paper text directly using Gemini Vision
app.post("/api/parse-student-handwriting", async (req, res) => {
  try {
    const { image, filename } = req.body;
    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        transcribedText: "Genotype is genetic parameters Bb. Phenotype is outer looks.",
        studentName: "Detected Student",
        rollNumber: "D-102"
      });
    }

    const systemInstruction = "You are an extremely accurate handwriting transcriber and OCR expert for exam scripts.";
    const prompt = `Analyze this handwritten student answer script image carefully. 
    1. Transcribe the entire handwritten student response text accurately and completely. Do not summarize. Preserve layout if possible.
    2. Try to detect the student's name and roll number (or student ID) written on the page header.
    Please return the results as a clean JSON structure.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        transcribedText: { type: Type.STRING, description: "Continuous parsed literal text of the script answers" },
        studentName: { type: Type.STRING, description: "Detected student name, or 'Unknown' if not found" },
        rollNumber: { type: Type.STRING, description: "Detected roll number / student ID, or 'Unknown' if not found" }
      },
      required: ["transcribedText", "studentName", "rollNumber"]
    };

    const result = await runGeminiPrompt(
      prompt,
      systemInstruction,
      "application/json",
      responseSchema,
      { data: image.data, mimeType: image.mimeType }
    );

    res.json(JSON.parse(result || "{}"));
  } catch (error: any) {
    console.error("Handwriting parse error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Segment to load Vite middleware for local development
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static bundles
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[InkMark AI] Full-stack server active at http://localhost:${PORT}`);
  });
};

startServer();
