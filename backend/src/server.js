import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = Number(process.env.PORT) || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 EduCompass Backend API listening on http://localhost:${PORT}`);
  });
});
