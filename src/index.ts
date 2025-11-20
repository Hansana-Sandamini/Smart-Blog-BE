import express from "express"
import cors from "cors"
import { testMiddleware } from "./middleware/testMiddleware"
import dotenv from "dotenv"
import mongoose from "mongoose"
import authRouter from "./routes/auth"
import postRouter from "./routes/post"
import aiRouter from "./routes/ai"
import { authenticate } from "./middleware/auth"
import { requireRole } from "./middleware/role"
import { Role } from "./models/user.model"

dotenv.config()

const PORT = process.env.PORT
const MONGO_URI = process.env.MONGO_URI as string
// console.log(process.env.JWT_SECRET)

const app = express()

// hama request ekktm apply wennoni 
// Built-in middleware (Global)
app.use(express.json())

// Third party middleware (Global)
app.use(
    cors({ 
        origin: ["http://localhost:5173", "https://smart-blog-fe.vercel.app"],
        methods: ["GET", "POST", "PUT", "DELETE"]
    })
)

app.use("/api/v1/auth", authRouter)
app.use("/api/v1/post", postRouter)
app.use("/api/v1/ai", aiRouter)

// testing
app.get("/", (req, res) => {
    res.send("Be Running...")
})

// global middleware
// app.use((req, res, next) => {
//     console.log("Hello")

//     if (true) {
//         // go forward
//         next()
//     } else {
//         // stop
//         res.sendStatus(400)
//     }
// })

// app.get(
//     "/", 
//     // (req, res, next) => {
//     //     // security
//     //     next()
//     // },
//     testMiddleware,
//     (req, res) => {
//         console.log("I'm router")
//         res.status(200).send("Ok")
//     }
// )

// app.get(
//     "/private", 
//     // (req, res, next) => {
//     //     // security
//     //     next()
//     // },
//     testMiddleware,
//     (req, res) => {
//         console.log("I'm router")
//         res.status(200).send("Ok")
//     }
// )

// app.get("/test", (req, res) => {
//     res.status(200).send("Test Ok")
// })




// http://localhost:5000/1234
// http://localhost:5000/hello

// app.get("/:id", (req, res) => {
//     const params = req.params
//     console.log(params)
//     console.log(params?.id)
//     res.status(200).send("Ok")
// })


// query params ?id=1234
// http://localhost:5000/?id=1234
// app.get("/", (req, res) => {
//     const params = req.query
//     console.log(params)
//     console.log(params?.id)
//     res.status(200).send("Ok")
// })



// sample route with auth

// public
app.get("/test-1", (req, res) => {})

// protected
app.get("/test-2", authenticate, (req, res) => {})

// admin only
app.get("/test-3", authenticate, requireRole([Role.ADMIN]), (req, res) => {})


mongoose
    .connect(MONGO_URI)
    .then(() => {
        console.log("DB Connected")
    })
    .catch((err) => {
        console.error(err)
        process.exit(1)
    })

app.listen(5000, () => {
    console.log("Server is running")
})
