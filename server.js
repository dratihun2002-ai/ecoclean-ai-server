import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json({ limit: "25mb" }));

app.get("/", (req, res) => {
  res.send("EcoClean AI Server работает");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("EcoClean AI Server запущен на порту " + PORT);
});