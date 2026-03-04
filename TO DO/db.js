const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const databaseFilePath = path.join(__dirname, "tasks.db");

const database = new sqlite3.Database(databaseFilePath);

database.serialize(function () {
  const createTableSql =
    "CREATE TABLE IF NOT EXISTS tasks (" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT," +
    "text TEXT," +
    "completed INTEGER," +
    "createdAt TEXT" +
    ")";

  database.run(createTableSql);
});

function executeSql(sql, callback) {
  database.all(sql, function (error, rows) {
    callback(error, rows);
  });
}

function executeSqlRun(sql, callback) {
  database.run(sql, function (error) {
    callback(error, this);
  });
}

module.exports = {
  database: database,
  executeSql: executeSql,
  executeSqlRun: executeSqlRun
};

