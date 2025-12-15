import express from "express";
import { deleteAccount, getProfile, signin, signOut, signup, updateProfile,} from "../../controller/auth/auth.js";
import verifyToken from "../../middleware/auth_middleware.js";


const router = express.Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/signOut", verifyToken, signOut)
router.delete("/deleteaccount", verifyToken, deleteAccount)
router.get("/getprofile",verifyToken, getProfile);
router.put("/updateprofile",verifyToken, updateProfile);

export default router;