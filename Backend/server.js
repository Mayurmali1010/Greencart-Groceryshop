const express = require('express');
const connectionDB = require('./src/config/connection/Connection');
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(require("path").join(__dirname, "uploads")));

const userRoutes = require("./src/routes/userRoutes")
const productRoutes = require("./src/routes/productRoutes")
const authRoutes = require("./src/routes/authRoutes")
const cartRoute = require("./src/routes/cartRoutes")
const orderRoute = require("./src/routes/orderRoutes")

app.use("/api/auth", authRoutes)
app.use("/api/users", userRoutes)
app.use("/api/products", productRoutes)
app.use("/api/cart", cartRoute)
app.use("/api/order", orderRoute)


connectionDB();

const port = process.env.PORT || 5050
app.listen(port, () => {
  console.log(`Server started at server ${port}`);
});
