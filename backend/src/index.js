const express = require("express");
const cors = require("cors");
require("dotenv").config();

const events = require("./routes/events.js");
const inventory = require("./routes/inventory.js");
const verify = require("./routes/verify.js");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/events", events);
app.use("/inventory", inventory);
app.use("/verify", verify);

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});