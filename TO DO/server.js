const express = require("express");
const path = require("path");
const app = express();

const routes = require("./routes");

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(function (request, response, next) {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");

  console.log(
    "[" + new Date().toISOString() + "]",
    request.method,
    request.url,
    "Query:",
    request.query,
    "Body:",
    request.body
  );

  if (request.method === "OPTIONS") {
    response.status(204).end();
    return;
  }

  next();
});

app.use("/", routes);

app.use(express.static(path.join(__dirname)));

const port = 3000;

app.listen(port, function () {
  console.log("Уязвимый TODO-сервер запущен на порту " + port);
});

