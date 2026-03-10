const express = require("express");
const { supabase } = require("../supabase.js");

const router = express.Router();

router.get("/", async (_req, res) => {
  const { data, error } = await supabase
    .from("inventory_events")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data);
});

module.exports = router;