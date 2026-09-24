const Database = require('better-sqlite3');
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

async function run() {
  console.log('Starting migration from SQLite to Supabase...');

  const dbPath = './prisma/dev.db';
  if (!fs.existsSync(dbPath)) {
    console.error('SQLite database not found at ' + dbPath);
    process.exit(1);
  }

  const sqlite = new Database(dbPath);
  const prisma = new PrismaClient();

  const convertBooleans = (record, fields) => {
    fields.forEach(f => {
      if (record[f] !== null && record[f] !== undefined) {
        record[f] = record[f] === 1 || record[f] === true || record[f] === 'true';
      }
    });
    return record;
  };

  const convertDates = (record, fields) => {
    fields.forEach(f => {
      if (record[f]) {
        record[f] = new Date(record[f]);
      }
    });
    return record;
  };

  try {
    const tables = [
      { name: 'SystemSettings', bools: [], dates: ['createdAt', 'updatedAt'] },
      { name: 'FinancialSettings', bools: ['autoRecalculate'], dates: ['updatedAt'] },
      { name: 'Announcement', bools: ['isPublished'], dates: ['createdAt', 'updatedAt'] },
      { name: 'PaymentDetail', bools: ['isActive'], dates: ['createdAt', 'updatedAt'] },
      { name: 'AuditLog', bools: [], dates: ['createdAt'] },
      { name: 'Setting', bools: [], dates: ['updatedAt'] },
      { name: 'Cycle', bools: [], dates: ['startDate', 'endDate', 'createdAt', 'updatedAt'] },
      { name: 'Member', bools: ['hasReceivedHandover'], dates: ['joinedAt', 'createdAt', 'updatedAt'] },
      { name: 'Contribution', bools: [], dates: ['paymentDate', 'createdAt', 'updatedAt'] },
      { name: 'FundHandover', bools: [], dates: ['handoverDate', 'createdAt', 'updatedAt'] },
      { name: 'Transaction', bools: [], dates: ['date', 'createdAt', 'updatedAt'] }
    ];

    const stats = {};

    console.log('\n--- Reading SQLite Records ---');
    for (const table of tables) {
      const rows = sqlite.prepare("SELECT * FROM " + '"' + table.name + '"').all();
      stats[table.name] = { sqlite: rows.length, postgres: 0, rows };
      console.log(table.name + ": " + rows.length + " records found.");
    }

    console.log('\n--- Migrating to Supabase PostgreSQL ---');
    for (const table of tables) {
      const { rows } = stats[table.name];
      if (rows.length === 0) {
        console.log("Skipping " + table.name + " (0 records)");
        continue;
      }

      console.log("Migrating " + rows.length + " records into " + table.name + "...");
      
      const processedRows = rows.map(r => {
        let converted = convertBooleans({ ...r }, table.bools);
        converted = convertDates(converted, table.dates);
        return converted;
      });

      const modelName = table.name.charAt(0).toLowerCase() + table.name.slice(1);
      const result = await prisma[modelName].createMany({
        data: processedRows,
        skipDuplicates: true
      });
      
      console.log("  -> Inserted " + result.count + " records.");
    }

    console.log('\n--- Verifying Postgres Records ---');
    let totalMigrated = 0;
    for (const table of tables) {
      const modelName = table.name.charAt(0).toLowerCase() + table.name.slice(1);
      const count = await prisma[modelName].count();
      stats[table.name].postgres = count;
      const status = count === stats[table.name].sqlite ? '? MATCH' : '? MISMATCH';
      console.log(table.name + ": SQLite (" + stats[table.name].sqlite + ") vs Postgres (" + count + ") " + status);
      totalMigrated += count;
    }
    
    console.log("\nMigration completed successfully! Total records in Postgres: " + totalMigrated);

  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    sqlite.close();
    await prisma.$disconnect();
  }
}

run();
