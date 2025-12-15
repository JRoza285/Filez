
import db from "#db/client";

async function seed() {
  try {
    console.log("🌱 Seeding the database...");

    // Clear existing data
    await db.query("DELETE FROM files");
    await db.query("DELETE FROM folders");

    // Insert folders
    const { rows: folders } = await db.query(`
      INSERT INTO folders (name)
      VALUES ('Documents'), ('Pictures'), ('Videos')
      RETURNING *;
    `);

    console.log("Folders created:", folders.map(f => f.name));

    // Insert 5 files per folder
    for (const folder of folders) {
      await db.query(`
        INSERT INTO files (name, size, folder_id)
        VALUES
          ('file1', 100, $1),
          ('file2', 101, $1),
          ('file3', 102, $1),
          ('file4', 103, $1),
          ('file5', 104, $1);
      `, [folder.id]);

      console.log(`Inserted 5 files for folder "${folder.name}"`);
    }

    console.log("🌱 Seeding complete!");
  } catch (err) {
    console.error("Seeding error:", err);
  } finally {
    await db.end();
  }
}

// Run the seed
(async () => {
  await db.connect();
  await seed();
})();

