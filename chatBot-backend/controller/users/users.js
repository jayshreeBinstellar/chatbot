import pool from "../../db.js"; // your Postgres pool
import { getGuiderResponse, generateConversationTitle, callWithA4FFallback } from "../../utils/guider.js";
import path from "path";


export const healthGuide = async (req, res) => {
  try {
    let { question, conversationId } = req.body;
    const userId = req.user?.userId;

    // Parse question if it's a JSON string
    let parsedQuestion = null;
    let incomingImageUrl = null;
    if (typeof question === "string") {
      try {
        parsedQuestion = JSON.parse(question);
        if (typeof parsedQuestion === 'object' && parsedQuestion.message) {
          question = parsedQuestion.message;
          if (parsedQuestion.image) {
            incomingImageUrl = parsedQuestion.image;
          }
        }
      } catch (e) {
        // Not JSON, treat as string
      }
    }

    let image = null;
    let imageUrlForResponse = null;
    if (req.file) {
      const imagePath = path.join('uploads', req.file.filename);
      imageUrlForResponse = `/uploads/${req.file.filename}`;
      image = {
        type: "image",
        url: imagePath,
      };
    } else if (incomingImageUrl) {
      // If image URL provided in question JSON, use it
      imageUrlForResponse = incomingImageUrl;
      // For AI service, convert to relative path if it's a full URL
      const relativePath = incomingImageUrl.startsWith('/uploads/') ? incomingImageUrl.slice(1) : incomingImageUrl;
      image = {
        type: "image",
        url: relativePath,
      };
    }

    // If user sent only image and no question
    if (!question && req.file) {
      question = "[User sent an image]";
    }

    // Normalize question input
    let finalQuestion = "";
    if (typeof question === "string") {
      finalQuestion = question.trim();
    } else if (typeof question === "object" && question?.message) {
      finalQuestion = String(question.message).trim();
    }

    // Validate
    if (!finalQuestion) {
      return res.status(400).json({ error: "Question is required" });
    }

    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    let convId = conversationId;

    if (convId) {
      // user provided a conversationId → validate it
      const convCheck = await pool.query(
        `SELECT id FROM conversations WHERE id = $1 AND user_id = $2`,
        [convId, userId]
      );

      if (convCheck.rows.length === 0) {
        // conversation not found → create new one
        const title = await callWithA4FFallback(generateConversationTitle, [finalQuestion]);

        const convResult = await pool.query(
          `INSERT INTO conversations (user_id, title)
       VALUES ($1, $2) RETURNING id`,
          [userId, title || "New Conversation"]
        );

        convId = convResult.rows[0].id;
      }
    } else {
      // No conversationId provided → create new conversation
      const title = await callWithA4FFallback(generateConversationTitle, [finalQuestion]);

      const convResult = await pool.query(
        `INSERT INTO conversations (user_id, title)
     VALUES ($1, $2) RETURNING id`,
        [userId, title || "New Conversation"]
      );

      convId = convResult.rows[0].id;
    }


    const aiResponseRaw = await callWithA4FFallback(getGuiderResponse, [
      userId,
      finalQuestion,
      image,
    ]);// Call AI service

    // Normalize AI response
    let aiResponse = {};
    if (!aiResponseRaw) aiResponse = { answer: "" };
    else if (typeof aiResponseRaw === 'string') aiResponse = { answer: aiResponseRaw };
    else aiResponse = aiResponseRaw;

    // Do NOT attach image into the AI response. Image belongs to the user's message.
    // Handle service busy response
    if (aiResponse.answer === "Service busy. Please try again later.") {
      return res.status(200).json({
        conversationId: convId,
        message: aiResponse,
      });
    }

    // Prepare user message object
    let userMessageObj = { message: finalQuestion };
    if (imageUrlForResponse) {
      userMessageObj.image = imageUrlForResponse;
    }

    // Store conversation pair in DB
    const pairResult = await pool.query(
      `INSERT INTO conversation_pairs
       (conversation_id, user_id, user_message, ai_response)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        convId,
        userId,
        JSON.stringify(userMessageObj),
        JSON.stringify(aiResponse),
      ]
    );

    //stored ai_response receives structured JSON (including image.url)
    const savedPair = pairResult.rows[0];
    try {
      if (typeof savedPair.ai_response === 'string') {
        savedPair.ai_response = JSON.parse(savedPair.ai_response);
      }
    } catch (e) {
      console.error("Error parsing saved ai_response:", e);
    }

    let responseImageUrl = imageUrlForResponse || null;
    try {
      if (!responseImageUrl && savedPair.ai_response && savedPair.ai_response.image && savedPair.ai_response.image.url) {
        responseImageUrl = savedPair.ai_response.image.url;
      }
    } catch (e) {
      console.error("Error extracting image URL from saved ai_response:", e);

    }

    return res.status(200).json({
      conversationId: convId,
      pair: savedPair,
      imageUrl: responseImageUrl,
    });

  } catch (error) {
    console.error("askAI error:", error);

    if (error.code === "23503") {
      return res.status(400).json({
        error: "Invalid conversation ID. Please start a new conversation.",
        details: error.detail,
      });
    }

    return res.status(503).json({ error: "Server is busy" });
  }
};



//get all conversation titles of the user
export const getUserConversation = async (req, res) => {
  try {
    const userId = req.user?.userId; // authenticated user ID from middleware
    if (!userId) return res.status(401).json({ error: "User not authenticated" }); //if no user id found
    const { offset = 0, limit = 20 } = req.query;

    //fetch conversations title from db
    const result = await pool.query(
      `SELECT id AS conversationId, title, created_at
       FROM conversations
       WHERE user_id = $1
       ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
       `,

      [userId, limit, offset]
    );

    //final response
    res.status(200).json({ conversations: result.rows });
  } catch (error) {
    //error handling
    console.error("getUserConversations error:", error);
    res.status(503).json({ error: "Server is busy" });
  }

}

//get Ai response and the user messages  according the conversation id
export const getConversationMessages = async (req, res) => {
  try {
    const userId = req.user?.userId;// authenticated user ID from middleware
    const { conversationId, offset = 0, limit = 20 } = req.query;

    if (!userId) return res.status(401).json({ error: "User not authenticated" }); //if no user id found

    //get conversation exist from db
    const result = await pool.query(
      `SELECT id, user_message, ai_response, created_at
       FROM conversation_pairs
       WHERE conversation_id = $1
       ORDER BY created_at ASC`
      + ` LIMIT $2 OFFSET $3`,
      [conversationId, limit, offset]
    );

    const messages = result.rows.map((row) => {
      let aiData = row.ai_response;
      try {
        if (typeof aiData === 'string') {
          aiData = JSON.parse(aiData);
        }
      } catch (e) {
        console.error("Error parsing ai_response:", e);
        // aiData = { answer: aiData };
      }

      // Parse user_message: if JSON, extract message and image; else, use as string
      let userMessage = row.user_message;
      let userImage = null;
      try {
        const parsedUserMessage = JSON.parse(row.user_message);
        if (typeof parsedUserMessage === 'object' && parsedUserMessage.message) {
          userMessage = parsedUserMessage.message;
          if (parsedUserMessage.image) {
            userImage = { url: parsedUserMessage.image };
          }
        }
      } catch (e) {
        // If not JSON, userMessage remains as string, userImage stays null
      }

      // If the AI response contained an image (from older entries), move it to `user_image`
      try {
        if (aiData && aiData.image && aiData.image.url) {
          userImage = { url: aiData.image.url };
          delete aiData.image; // remove from AI data so image is associated with the user message
        }
      } catch (e) {
        // ignore
      }

      return {
        id: row.id,
        user_message: userMessage,
        user_image: userImage,
        ai_response: aiData,
        created_at: row.created_at,
      };
    });

    //final response
    res.status(200).json({ messages });
  } catch (error) {
    console.error("getConversationMessages error:", error);
    res.status(503).json({ error: "Server is busy" });
  }
};


//delete multiple and single selected conversations
export const deleteConversation = async (req, res) => {
  try {
    const userId = req.user?.userId; // authenticated user ID from middleware
    const conversationId = req.query?.conversationId;// single conversation id from query param
    const conversationIds = req.body?.conversationIds;// multiple conversation ids from body

    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    // Determine which IDs to delete
    let idsToDelete = [];

    //single conversation delete
    if (conversationId) {
      idsToDelete = [parseInt(conversationId, 10)]; //single id
    } else if (conversationIds && Array.isArray(conversationIds) && conversationIds.length > 0) {
      idsToDelete = conversationIds.map((id) => parseInt(id, 10)); // multiple ids 
    } else {
      return res.status(400).json({ error: "conversationId or conversationIds required" });//if no id found
    }

    // delete related messages first
    const deletedMessages = await pool.query(
      `DELETE FROM conversation_pairs WHERE user_id = $1 AND conversation_id = ANY($2::int[])`,
      [userId, idsToDelete]
    );

    // delete conversation records
    const deletedConversations = await pool.query(
      `DELETE FROM conversations WHERE user_id = $1 AND id = ANY($2::int[])`,
      [userId, idsToDelete]
    );

    if (deletedConversations.rowCount === 0) {
      return res.status(404).json({ message: "No conversations found to delete" });
    }

    return res.status(200).json({
      message: `${deletedConversations.rowCount} conversation(s) and ${deletedMessages.rowCount} message(s) deleted successfully.`,
    });
  } catch (error) {
    console.error("deleteConversation error:", error);
    return res.status(503).json({ error: "Server is busy" });
  }
};


