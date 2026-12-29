    const express = require("express")
    const { GetAllUser, GetUserById, AddUser, UpdateUser, DeleteUser } = require("../controllers/userController")
    const authMiddleware = require("../middlewares/authMiddleware")
    const { userUpload } = require("../middlewares/multer");
const adminMiddleware = require("../middlewares/adminMiddleware");

    const router = express.Router()

    router.get("/", authMiddleware,adminMiddleware, GetAllUser)
    router.get("/:id", authMiddleware,adminMiddleware, GetUserById)
    router.post("/add", authMiddleware,adminMiddleware,userUpload.single("profileImage"), AddUser)
    router.put("/update/:id", authMiddleware,adminMiddleware,userUpload.single("profileImage"), UpdateUser)
    router.delete("/delete/:id", authMiddleware,adminMiddleware, DeleteUser)

    module.exports = router
