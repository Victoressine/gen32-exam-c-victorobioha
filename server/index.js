import mongoose from "mongoose";
import { createApp } from "./app.js";
import Bread from "./models/Bread.js";

const PORT = process.env.PORT || 8000;
const MONGO_URI = process.env.MONGO_URI;
const CLIENT_URL = process.env.CLIENT_URL;
const JWT_SECRET = process.env.JWT_SECRET;

const app = createApp(Bread, {
    clientUrl: CLIENT_URL,
});

mongoose
    .connect(MONGO_URI)
    .then(() => {
        console.log("Database connected");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(() => {
        console.error("Database connection failed");
        process.exit(1);
    });