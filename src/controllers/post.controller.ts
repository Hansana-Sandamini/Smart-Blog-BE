
// create post
// get all post
// get my post

import { Request, Response } from "express"
import { AuthRequest } from "../middleware/auth"
import cloudinary from "../config/cloudinary";
import { Post } from "../models/post.model";
import { upload } from "../middleware/upload";
import { skip } from "node:test";

// api/v1/post/create
export const createPost = async (req: AuthRequest, res: Response) => {
    try {
        const { title, content, tags } = req.body

        console.log(req.user)

        req.user.sub  // userId from token payload

        let imageURL = ""

        if (req.file) {
            const result: any = await new Promise((resole, reject) => {
                const upload_stream = cloudinary.uploader.upload_stream(
                    { folder: "posts" },
                    (error, result) => {
                        if (error) {
                            return reject(error)
                        }
                        resole(result)  // success return 
                    }
                )
                upload_stream.end(req.file?.buffer)
            })
        
            imageURL = result.secure_url

            // and get URL

            // req.file?.buffer  // multer memory buffer
        
        }

        // save post to mongoDB

        // "one,two,three"
        const newPost = new Post({
            title,
            content,
            tags: tags.split(","),
            imageURL,
            author: req.user.sub   // from auth middleware
        })
        await newPost.save()
        
        res.status(201).json({
            message: "Post Created Successfully",
            data: newPost
        })

        // res.send(req.user)
    
    } catch (err) {
        console.error(err)
        res.status(500).json({ message: "Fail to create post" })
    }

}


// api/v1/post/
// http://localhost:5000/api/v1/post/?page=1&limit=10
export const getAllPost = async (req: Request, res: Response) => {
    try {
        // pagination
        // const { page, limit } = req.body
        // console.log(page, limit)
        const page = parseInt(req.query.page as string) | 1
        const limit = parseInt(req.query.limit as string) | 10
        const skip = (page - 1) * limit

        const posts = await Post.find()
            .populate("author", "firstname email")   // related model data
            .sort({ createdAt: -1 })   // change order
            .skip(skip)     //ignore data for pagination
            .limit(limit)   // data count currently need
        
            const total = await Post.countDocuments()
            res.status(200).json({
                message: "Post Data",
                data: posts,
                totalPages: Math.ceil(total / limit),
                totalCount: total
            })

    } catch (err) {
        console.error(err)
        res.status(500).json({message: "Failed to fetch posts"})
    }
}

// api/v1/post/me
export const getMyPost = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.sub

        const page = parseInt(req.query.page as string) || 1
        const limit = parseInt(req.query.limit as string) || 10
        const skip = (page - 1) * limit

        const myPosts = await Post.find({ author: userId })
            .populate("author", "firstname email") 
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)

        const total = await Post.countDocuments({ author: userId })

        res.status(200).json({
            message: "My Posts",
            data: myPosts,
            totalPages: Math.ceil(total / limit),
            totalCount: total
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Failed to fetch your posts" })
    }
}
