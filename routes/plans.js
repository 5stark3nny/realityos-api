
const router = require("express").Router();
const pool = require("../db");

// Require a logged-in user for every plans route.
router.use((req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "Please sign in first." });
  }

  next();
});

// Get the signed-in user's saved plans.
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, goal, resources, blockers, budget,
              daily_minutes, created_at
       FROM plans
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.session.user.id]
    );

    res.json({ plans: result.rows });
  } catch (error) {
    console.error("Load plans error:", error.message);
    res.status(500).json({ error: "Unable to load your plans." });
  }
});

// Save a new plan for the signed-in user.
router.post("/", async (req, res) => {
  const goal = String(req.body.goal || "").trim();
  const resources = String(req.body.resources || "").trim();
  const blockers = String(req.body.blockers || "").trim();
  const budget = Number(req.body.budget ?? 0);
  const dailyMinutes = Number(req.body.daily_minutes ?? 60);

  if (!goal) {
    return res.status(400).json({ error: "Please enter your goal." });
  }

  if (
    !Number.isFinite(budget) ||
    budget < 0 ||
    budget > 9999999999.99
  ) {
    return res.status(400).json({ error: "Enter a valid budget." });
  }

  if (
    !Number.isInteger(dailyMinutes) ||
    dailyMinutes < 1 ||
    dailyMinutes > 1440
  ) {
    return res.status(400).json({ error: "Enter valid daily minutes." });
  }

  if (resources.length > 5000 || blockers.length > 5000) {
    return res.status(400).json({ error: "Your text is too long." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO plans
         (user_id, goal, resources, blockers, budget, daily_minutes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, goal, resources, blockers, budget,
                 daily_minutes, created_at`,
      [
        req.session.user.id,
        goal,
        resources,
        blockers,
        budget,
        dailyMinutes
      ]
    );

    res.status(201).json({ plan: result.rows[0] });
  } catch (error) {
    console.error("Save plan error:", error.message);
    res.status(500).json({ error: "Unable to save your plan." });
  }
});

module.exports = router;
