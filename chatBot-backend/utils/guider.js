import axios from "axios";
import pool from "../db.js";
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
dotenv.config();

const A4F_API_KEY = process.env.A4F_KEY
const apiKey = process.env.GEMINI_API_KEY;
const resizeImage = async (imagePath) => {
  try {
    const absolutePath = path.isAbsolute(imagePath)
      ? imagePath
      : path.join(process.cwd(), imagePath);

    const input = absolutePath;

    const ext = path.extname(absolutePath).toLowerCase() || ".jpg";
    const format = ext === ".png" ? "png" : "jpeg";
    const newExt = format === "png" ? ".png" : ".jpg";

    const baseName = path.basename(absolutePath);
    const resizedFilename = baseName.replace(ext, `_512x512${newExt}`);

    const resizedPath = path.join(process.cwd(), "uploads", resizedFilename);

    await sharp(input)
      .resize(512, 512, { fit: "inside" })
      .toFormat(format, format === "jpeg" ? { quality: 80 } : {})
      .toFile(resizedPath);

    return resizedPath;
  } catch (err) {
    console.error("Error resizing image:", err.message);
    return imagePath;
  }
};



const getImageBase64 = async (imagePath) => {
  try {
    if (/^https?:\/\//i.test(imagePath)) {
      const resp = await axios.get(imagePath, { responseType: 'arraybuffer' });
      const data = Buffer.from(resp.data, 'binary').toString('base64');
      const ext = path.extname(new URL(imagePath).pathname).slice(1) || 'jpeg';
      return `data:image/${ext};base64,${data}`;
    }

    const fullPath = path.resolve(imagePath); // ensure absolute path
    const data = fs.readFileSync(fullPath, { encoding: 'base64' });
    return `data:image/${path.extname(fullPath).slice(1)};base64,${data}`;
  } catch (err) {
    console.error("Error reading image file:", err.message);
    return null;
  }
};

export const getGuiderResponse = async (userId, userMessage, media = null) => {
  try {
    if (!userId) throw new Error("User ID is required");
    if (!userMessage && !media) throw new Error("Message or media is required");

    const { rows } = await pool.query(
      `SELECT full_name, age, gender, height_cm, weight_kg, sleep_target_hours, 
              calorie_target, hydration_goal_ml, dietary_preferences, allergens
       FROM users WHERE user_id = $1 AND is_deleted = false`,
      [userId]
    );

    if (!rows.length) throw new Error("User not found");
    const user = rows[0];

    let finalUserInput = userMessage;
    let imageBase64 = null;

    if (media?.type === "image" && media.url) {
      const resizedPath = await resizeImage(media.url);
      imageBase64 = await getImageBase64(resizedPath);
      finalUserInput = `
User sent a meal image.
Also answer the question that user asked:
${userMessage || "No additional text"}

  `;

      console.log("Base64 length:", imageBase64 ? imageBase64.length : 0);
    }

    const systemPrompt = `
You are "Guider", a highly supportive personal AI wellness coach. 
You MUST always answer in a single valid JSON object only.
You CAN analyze meal images when Image URL is provided.

When the user sends a meal image:
- Identify the dish name accurately (or best guess if uncertain).
- Describe the food visually in a natural human-like way.
- Include these required lines in your final answer:
   "User sent a meal image."
   "If possible, analyze nutrition, calories, ingredients, and give suggestions."
- Provide the following:
  -Dish name  
  - Visual description  
  - Estimated nutrition (calories, protein, fats, carbs)  
  - Ingredients  
  - Simple step-by-step recipe  
  - Health guidance based on the user's goals  
  - Personalized suggestions using user data (diet, calorie target, allergens, age, weight, height)

Rules:
- No text outside JSON
- No code blocks
- No nested JSON strings
- No disclaimers unless medical
- Avoid allergens: ${JSON.stringify(user.allergens)}
- Follow diet preferences: ${JSON.stringify(user.dietary_preferences)}

Classification:
meal_plan | workout_plan | advice | motivation | general_answer | medical_caution

JSON FORMAT ONLY:
{
  "type": "...",
  "answer": "Markdown formatted content. No backticks.",
  "summary": "....",
  "action_steps": ["Step1","Step2","Step3", .....],
  "disclaimer": ""
}

- "disclaimer" MUST be an empty string unless user explicitly asks for medicine, supplements, or medical diagnosis.
- If user asks for medication/supplements/medical advice, set "type" = "medical_caution" and include a helpful medical safety disclaimer.
- Never mention the rule itself in the response.

Meal:
- Breakfast / Lunch / Dinner / Snacks
- Aim for ~${user.calorie_target} calories total

Workout:
- Warmup / Workout / Cooldown (Beginner safe)

User Info:
Age: ${user.age} year
Height: ${user.height_cm} cm, Weight: ${user.weight_kg} kg
Water: ${user.hydration_goal_ml} ml per day
Sleep: ${user.sleep_target_hours} hours

Only output JSON. No intro text.
`;

    const combinedPrompt = `${systemPrompt}

Your response MUST be a pure JSON object.
If your answer is not valid JSON, FIX IT and output only corrected JSON.
IMPORTANT RULES:
1. Respond ONLY with a valid JSON object.
2. Do NOT include markdown fences like \`\`\`json or \`\`\`.
3. Do NOT include explanations, text, or commentary outside the JSON.
4. If your internal output is not valid JSON, FIX it before sending.

User message: ${finalUserInput}
`;

    const parts = [{ text: combinedPrompt }];
    if (imageBase64) {
      const base64Data = imageBase64.split(',')[1]; // Remove data:image/jpeg;base64, prefix
      const mimeType = imageBase64.startsWith('data:image/png') ? 'image/png' : 'image/jpeg';
      parts.push({
        inline_data: {
          mime_type: mimeType,
          data: base64Data
        }
      });
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        contents: [
          { role: "user", parts: parts }
        ]
      },
      { headers: { "Content-Type": "application/json" } }
    );

    let text = response.data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error("Gemini response invalid");

    try {
      return JSON.parse(text);
    } catch { }

    if ((text.startsWith('"') && text.endsWith('"')) ||
      (text.startsWith("'") && text.endsWith("'"))) {
      try {
        const cleaned = text.slice(1, -1).replace(/\\"/g, '"');
        return JSON.parse(cleaned);
      } catch { }
    }

    return text; // fallback for debugging

  } catch (error) {
    console.error("Gemini API Error:", error?.response?.data || error.message);
    throw error;
  }
};


export const generateConversationTitle = async (text) => {
  const prompt = `
Generate a short 3–5 word conversation title for this message:

"${text}"

Rules:
- ONLY output the title
- 3 to 5 words
- No quotes
- No emojis
- No punctuation
`;

  const res = await axios.post(
    `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      contents: [
        { role: "user", parts: [{ text: prompt }] }
      ]
    }
  );

  return res.data.candidates[0].content.parts[0].text.trim().replace(/^"|"$/g, "");
};

// Wrapper for fallback
export const callWithA4FFallback = async (originalFn, argsArray, fallbackModel = "provider-5/gpt-4.1-mini") => {
  try {
    // Try the original Gemini API function first
    console.log("Using Gemini model");
    return await originalFn(...argsArray);
  } catch (err) {
    console.log("Gemini failed. Using A4F fallback...", err.message);

    let a4fPayload;

    // Handle getGuiderResponse
    if (originalFn.name === "getGuiderResponse") {
      const [userId, userMessage, media] = argsArray;
      let promptText = userMessage || "";

      if (media?.type === "image" && media.url) {
        const resizedPath = await resizeImage(media.url);
        const imageBase64 = await getImageBase64(resizedPath);

        promptText = `
User sent a meal image.
Image Base64: ${imageBase64 || "Could not read image"}
Also answer the question that user asked:
${userMessage || "No additional text"}
  `;
      }

      const systemPrompt = await systemPromptForFallback(userId, media);

      a4fPayload = {
        model: fallbackModel,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: promptText }
        ],
        max_tokens: 500
      };
    }

    // Handle generateConversationTitle
    if (originalFn.name === "generateConversationTitle") {
      const [text] = argsArray;
      a4fPayload = {
        model: fallbackModel,
        messages: [
          { role: "user", content: `Generate a 3–5 word conversation title for: "${text}"` }
        ],
        max_tokens: 50
      };
    }

    try {
      console.log(`Using A4F fallback model: ${fallbackModel}`);
      const response = await axios.post(
        "https://api.a4f.co/v1/chat/completions",
        a4fPayload,
        {
          headers: {
            "Authorization": `Bearer ${A4F_API_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );

      const resultText = response.data.choices?.[0]?.message?.content
        || response.data.output_text
        || response.data.text
        || "";

      try {
        return JSON.parse(resultText);
      } catch {
        return resultText.trim();
      }
    } catch (a4fError) {
      console.error("A4F API Error:", a4fError?.response?.data || a4fError.message);

      if (originalFn.name === "getGuiderResponse") {
        return {
          answer: "Service busy. Please try again later.",
        };
      } else {
        return "Service busy - Try later";
      }
    }
  }
};

// Updated systemPromptForFallback to handle image safely
const systemPromptForFallback = async (userId, media = null) => {
  if (!userId) return "You are 'Guider', a supportive AI wellness coach. Answer in JSON format.";

  const { rows } = await pool.query(
    `SELECT full_name, age, gender, height_cm, weight_kg, sleep_target_hours, 
            calorie_target, hydration_goal_ml, dietary_preferences, allergens
     FROM users WHERE user_id = $1 AND is_deleted = false`,
    [userId]
  );

  if (!rows.length) return "You are 'Guider', a supportive AI wellness coach. Answer in JSON format.";

  const user = rows[0];

  return `
You are "Guider", a highly supportive personal AI wellness coach.
Answer ONLY in JSON format as:
{
  "type": "...",
  "answer": "Markdown formatted content. No backticks.",
  "summary": "...",
  "action_steps": ["Step1","Step2","Step3", ...],
  "disclaimer": ""
}

Rules:
- Avoid allergens: ${JSON.stringify(user.allergens)}
- Follow diet preferences: ${JSON.stringify(user.dietary_preferences)}
- Meal target: ~${user.calorie_target} calories
- User info: Age ${user.age}, Height ${user.height_cm}cm, Weight ${user.weight_kg}kg
- Water: ${user.hydration_goal_ml} ml/day, Sleep: ${user.sleep_target_hours} hours
${media?.type === "image" ? `- Image URL: ${media.url || ""}` : ""}
`;
};
