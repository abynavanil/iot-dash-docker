import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();
const { Pool } = pkg;

// ✅ Connect to PostgreSQL
const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOST || "localhost",
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: process.env.POSTGRES_PORT || 5432,
});

// ✅ Get command line argument (query type)
const queryType = process.argv[2] || "recent";

async function queryDatabase() {
  try {
    let result;
    let query;

    switch (queryType) {
      case "recent":
        // Show last 20 records
        query = "SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 20";
        result = await pool.query(query);
        console.log("\n📊 Last 20 Records:\n");
        break;

      case "count":
        // Count total records
        query = "SELECT COUNT(*) as total FROM sensor_data";
        result = await pool.query(query);
        console.log(`\n📊 Total Records: ${result.rows[0].total}\n`);
        return;

      case "topics":
        // Count by topic
        query =
          "SELECT topic, COUNT(*) as count FROM sensor_data GROUP BY topic ORDER BY count DESC";
        result = await pool.query(query);
        console.log("\n📊 Records per Topic:\n");
        result.rows.forEach((row) => {
          console.log(`  ${row.topic}: ${row.count} records`);
        });
        console.log();
        return;

      case "stats":
        // Statistics per topic
        query =
          "SELECT topic, COUNT(*) as count, AVG(value) as avg, MIN(value) as min, MAX(value) as max FROM sensor_data GROUP BY topic ORDER BY topic";
        result = await pool.query(query);
        console.log("\n📊 Statistics per Topic:\n");
        result.rows.forEach((row) => {
          console.log(`  ${row.topic}:`);
          console.log(`    Count: ${row.count}`);
          console.log(`    Avg: ${parseFloat(row.avg).toFixed(2)}`);
          console.log(`    Min: ${parseFloat(row.min).toFixed(2)}`);
          console.log(`    Max: ${parseFloat(row.max).toFixed(2)}\n`);
        });
        return;

      case "latest":
        // Latest value for each topic
        query =
          "SELECT DISTINCT ON (topic) topic, value, created_at FROM sensor_data ORDER BY topic, created_at DESC";
        result = await pool.query(query);
        console.log("\n📊 Latest Value per Topic:\n");
        result.rows.forEach((row) => {
          console.log(
            `  ${row.topic}: ${row.value} (${new Date(row.created_at).toLocaleString()})`
          );
        });
        console.log();
        return;

      default:
        // Show last 20 records
        query = "SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 20";
        result = await pool.query(query);
        console.log("\n📊 Last 20 Records:\n");
    }

    // Display results in a table format
    if (result.rows.length === 0) {
      console.log("No data found.\n");
      return;
    }

    console.log("ID | Topic                | Value    | Created At");
    console.log("---|----------------------|----------|----------------------------");
    result.rows.forEach((row) => {
      const topic = row.topic.padEnd(20);
      const value = parseFloat(row.value).toFixed(2).padStart(8);
      const date = new Date(row.created_at).toLocaleString();
      console.log(
        `${row.id.toString().padStart(2)} | ${topic} | ${value} | ${date}`
      );
    });
    console.log();
  } catch (err) {
    console.error("❌ Database query error:", err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// ✅ Show usage if help requested
if (queryType === "help" || queryType === "-h" || queryType === "--help") {
  console.log(`
📊 Database Query Tool

Usage: node query-db.js [query-type]

Query Types:
  recent  - Show last 20 records (default)
  count   - Show total record count
  topics  - Show count per topic
  stats   - Show statistics per topic (avg, min, max)
  latest  - Show latest value for each topic
  help    - Show this help message

Examples:
  node query-db.js recent
  node query-db.js count
  node query-db.js topics
  node query-db.js stats
  node query-db.js latest
`);
  process.exit(0);
}

queryDatabase();


