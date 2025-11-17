# Viewing PostgreSQL Data in Terminal

## Database Schema

All sensor data is stored in the `sensor_data` table with these columns:

- **id** - Auto-incrementing primary key
- **topic** - MQTT topic name (e.g., `factory/energy/1`)
- **value** - Sensor value (numeric)
- **created_at** - Timestamp when data was received

## Method 1: Using psql (PostgreSQL Command Line)

### Connect to Database

```bash
psql -h localhost -U <POSTGRES_USER> -d <POSTGRES_DB>
```

Or if using default settings:

```bash
psql -h localhost -U postgres -d iot_db
```

**Note**: Replace `<POSTGRES_USER>` and `<POSTGRES_DB>` with your actual values from `.env` file.

### Useful SQL Queries

#### View All Data (Last 20 Records)

```sql
SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 20;
```

#### View All Data for a Specific Topic

```sql
SELECT * FROM sensor_data WHERE topic = 'factory/energy/1' ORDER BY created_at DESC;
```

#### Count Total Records

```sql
SELECT COUNT(*) FROM sensor_data;
```

#### Count Records per Topic

```sql
SELECT topic, COUNT(*) as count FROM sensor_data GROUP BY topic ORDER BY count DESC;
```

#### View Latest Data for Each Topic

```sql
SELECT DISTINCT ON (topic) topic, value, created_at
FROM sensor_data
ORDER BY topic, created_at DESC;
```

#### View Data from Last Hour

```sql
SELECT * FROM sensor_data
WHERE created_at > NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC;
```

#### View Average Value per Topic

```sql
SELECT topic, AVG(value) as average, MIN(value) as min, MAX(value) as max, COUNT(*) as count
FROM sensor_data
GROUP BY topic;
```

#### View Recent Data (Last 10 Minutes)

```sql
SELECT topic, value, created_at
FROM sensor_data
WHERE created_at > NOW() - INTERVAL '10 minutes'
ORDER BY created_at DESC;
```

#### Delete Old Data (Older than 7 Days)

```sql
DELETE FROM sensor_data WHERE created_at < NOW() - INTERVAL '7 days';
```

### Exit psql

```sql
\q
```

## Method 2: Create a Query Script

I can create a Node.js script to query the database easily. Would you like me to create one?

## Method 3: Quick One-Line Queries

You can also run queries directly from terminal without entering psql:

```bash
psql -h localhost -U <POSTGRES_USER> -d <POSTGRES_DB> -c "SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 10;"
```

## Example Output

When you run `SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 5;`, you'll see:

```
 id |        topic         | value  |        created_at
----+----------------------+--------+--------------------------
 45 | factory/energy/1     | 102.34 | 2024-01-15 14:23:45.123
 44 | factory/temperature  |  25.67 | 2024-01-15 14:23:44.987
 43 | factory/humidity      |  62.12 | 2024-01-15 14:23:43.456
 42 | factory/energy/2     | 145.89 | 2024-01-15 14:23:42.789
 41 | factory/pressure     | 1052.3 | 2024-01-15 14:23:41.234
```

## Check Your .env File

Your database connection details are in `iot-backend/.env`:

```
POSTGRES_USER=your_username
POSTGRES_HOST=localhost
POSTGRES_DB=your_database_name
POSTGRES_PASSWORD=your_password
POSTGRES_PORT=5432
```

Use these values to connect!

## Troubleshooting

### "psql: command not found"

Install PostgreSQL client:

- **macOS**: `brew install postgresql`
- **Ubuntu/Debian**: `sudo apt-get install postgresql-client`
- **Windows**: Install PostgreSQL from https://www.postgresql.org/download/

### "password authentication failed"

Make sure you're using the correct password from your `.env` file.

### "database does not exist"

Check your `POSTGRES_DB` value in `.env` file.

### "connection refused"

Make sure PostgreSQL is running:

- **macOS**: `brew services start postgresql`
- **Linux**: `sudo systemctl start postgresql`
- **Windows**: Check PostgreSQL service in Services

