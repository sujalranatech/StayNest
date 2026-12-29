import { app } from "./app.js";
import { connectToDatabase } from "./db.js";

const PORT = Number(process.env.PORT || 5000);

connectToDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`StayNest API server listening on http://localhost:${PORT}`);
    });
  })
  .catch(() => {
    console.error("Failed to start StayNest API server. Check the database connection and server environment.");
    process.exit(1);
  });
