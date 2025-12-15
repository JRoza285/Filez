import express from "express";
import morgan from "morgan";
import db from "#db/client";

const app = express();

// Middleware
app.use(morgan("dev"));
app.use(express.json()); // Parse JSON bodies

// GET /files
app.get("/files", async (req, res, next) => {
  try {
    const { rows } = await db.query(`
      SELECT f.id, f.name, f.size, f.folder_id, fo.name AS folder_name
      FROM files f
      JOIN folders fo ON f.folder_id = fo.id
    `);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /folders
app.get("/folders", async (req, res, next) => {
  try {
    const { rows } = await db.query(`SELECT id, name FROM folders`);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /folders/:id
app.get("/folders/:id", async (req, res, next) => {
  try {
    const folderId = req.params.id;

    const { rows } = await db.query(`
      SELECT fo.id, fo.name,
      COALESCE(json_agg(json_build_object(
        'id', f.id,
        'name', f.name,
        'size', f.size,
        'folder_id', f.folder_id
      )) FILTER (WHERE f.id IS NOT NULL), '[]') AS files
      FROM folders fo
      LEFT JOIN files f ON f.folder_id = fo.id
      WHERE fo.id = $1
      GROUP BY fo.id;
    `, [folderId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Folder not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /folders/:id/files
app.post("/folders/:id/files", async (req, res, next) => {
  try {
    const folderId = req.params.id;

    // ✅ Check if body exists first
    if (!req.body) {
      return res.status(400).json({ error: "Request body is required" });
    }

    const { name, size } = req.body;

    // Validate required fields
    if (!name || !size) {
      return res.status(400).json({ error: "Missing required fields: name, size" });
    }

    // Check folder existence
    const { rows: folderRows } = await db.query(
      `SELECT id FROM folders WHERE id = $1`,
      [folderId]
    );
    if (folderRows.length === 0) {
      return res.status(404).json({ error: "Folder not found" });
    }

    // Insert new file
    const { rows: newFileRows } = await db.query(
      `INSERT INTO files (name, size, folder_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, size, folderId]
    );

    res.status(201).json(newFileRows[0]);
  } catch (err) {
    next(err);
  }
});


// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal Server Error" });
});

export default app;
