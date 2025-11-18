import { Router } from "express";
import { createPost, getAllPost, getMyPost } from "../controllers/post.controller";
import { authenticate } from "../middleware/auth";
import { requireRole } from "../middleware/role";
import { Role } from "../models/user.model";
import { upload } from "../middleware/upload";

const router = Router()

// create post - authenticated users
router.post(
    "/create", 
    authenticate, 
    requireRole([Role.AUTHOR, Role.ADMIN]), 
    upload.single("image"),  // from data key name
    createPost
)

// get all post - public
router.get("/", getAllPost)

// get my post - authenticated users
router.get("/me", authenticate, requireRole([Role.AUTHOR, Role.ADMIN]), getMyPost)

export default router

