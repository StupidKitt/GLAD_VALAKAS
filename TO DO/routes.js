const express = require("express");
const router = express.Router();
const databaseModule = require("./db");

const executeSql = databaseModule.executeSql;
const executeSqlRun = databaseModule.executeSqlRun;

router.get("/tasks", function (request, response) {
  const filter = request.query.filter || "all";
  const page = request.query.page;
  const limit = request.query.limit;

  let whereClause = "";
  if (filter === "active") {
    whereClause = "WHERE completed = 0";
  } else if (filter === "completed") {
    whereClause = "WHERE completed = 1";
  }

  let paginationPart = "";
  if (page && limit) {
    const offsetExpression = "(" + page + " - 1) * " + limit;
    paginationPart = " LIMIT " + limit + " OFFSET " + offsetExpression;
  }

  const sql = "SELECT * FROM tasks " + whereClause + " ORDER BY id DESC" + paginationPart;

  executeSql(sql, function (error, rows) {
    if (error) {
      response.status(500).json({
        error: String(error),
        stack: error.stack
      });
      return;
    }

    response.json(rows);
  });
});

router.post("/tasks", function (request, response) {
  const body = request.body || {};

  const columnNames = Object.keys(body);
  const columnValues = Object.values(body).map(function (value) {
    if (typeof value === "boolean") {
      return value ? 1 : 0;
    }
    if (typeof value === "number") {
      return value;
    }
    return "'" + String(value) + "'";
  });

  if (columnNames.indexOf("createdAt") === -1) {
    columnNames.push("createdAt");
    columnValues.push("'" + new Date().toISOString() + "'");
  }

  const sql =
    "INSERT INTO tasks (" +
    columnNames.join(", ") +
    ") VALUES (" +
    columnValues.join(", ") +
    ")";

  executeSqlRun(sql, function (error, statementContext) {
    if (error) {
      response.status(500).json({
        error: String(error),
        stack: error.stack
      });
      return;
    }

    const id = statementContext.lastID;
    const selectSql = "SELECT * FROM tasks WHERE id = " + id;

    executeSql(selectSql, function (selectError, rows) {
      if (selectError) {
        response.status(500).json({
          error: String(selectError),
          stack: selectError.stack
        });
        return;
      }

      response.status(201).json(rows[0] || { id: id });
    });
  });
});

router.patch("/tasks/:id", function (request, response) {
  const id = request.params.id;
  const body = request.body || {};

  const assignments = Object.keys(body).map(function (key) {
    const value = body[key];
    if (typeof value === "boolean") {
      return key + " = " + (value ? 1 : 0);
    }
    if (typeof value === "number") {
      return key + " = " + value;
    }
    return key + " = '" + String(value) + "'";
  });

  if (assignments.length === 0) {
    response.status(400).json({
      error: "Нет данных для обновления"
    });
    return;
  }

  assignments.push("createdAt = createdAt");

  const sql = "UPDATE tasks SET " + assignments.join(", ") + " WHERE id = " + id;

  executeSqlRun(sql, function (error) {
    if (error) {
      response.status(500).json({
        error: String(error),
        stack: error.stack
      });
      return;
    }

    const selectSql = "SELECT * FROM tasks WHERE id = " + id;

    executeSql(selectSql, function (selectError, rows) {
      if (selectError) {
        response.status(500).json({
          error: String(selectError),
          stack: selectError.stack
        });
        return;
      }

      response.json(rows[0] || { id: id });
    });
  });
});

router.delete("/tasks/:id", function (request, response) {
  const id = request.params.id;
  const sql = "DELETE FROM tasks WHERE id = " + id;

  executeSqlRun(sql, function (error) {
    if (error) {
      response.status(500).json({
        error: String(error),
        stack: error.stack
      });
      return;
    }

    response.json({ success: true });
  });
});

router.delete("/tasks/completed", function (request, response) {
  const sql = "DELETE FROM tasks WHERE completed = 1";

  executeSqlRun(sql, function (error) {
    if (error) {
      response.status(500).json({
        error: String(error),
        stack: error.stack
      });
      return;
    }

    response.json({ success: true });
  });
});

module.exports = router;

