import express from "express";
import { deleteConversation, getConversationMessages, getUserConversation, healthGuide } from "../../controller/users/users.js";
import verifyToken from "../../middleware/auth_middleware.js";
import upload from "../../utils/upload.js";


const router = express.Router();

router.post("/guide",verifyToken, upload.single('image'), healthGuide);
router.get("/conversations", verifyToken, getUserConversation);
router.get("/conversations/messages", verifyToken, getConversationMessages);
router.delete("/conversations/delete", verifyToken, deleteConversation);
// router.get("/conversations/download", verifyToken, downloadConversation)

export default router;
