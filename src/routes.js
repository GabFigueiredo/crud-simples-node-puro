import { Database } from "../database/database.js";
import { buildRoutePath } from "./utils/build-route-path.js";
import { randomUUID } from "node:crypto";

const database = new Database();

export const routes = [
  {
    method: "GET",
    url: buildRoutePath("/task"),
    handler: (req, res) => {
      const { id } = req.params;
      const result = database.selectById(id);
      res.writeHead(200).end(JSON.stringify(result));
    },
  },
  {
    method: "GET",
    url: buildRoutePath("/task/:id"),
    handler: (req, res) => {
      const result = database.select();
      res.writeHead(200).end(JSON.stringify(result));
    },
  },
  {
    method: "POST",
    url: buildRoutePath("/task"),
    handler: (req, res) => {
      const payload = {
        id: randomUUID(),
        name: req.body.name,
        status: "to-do",
      };

      const results = database.insert(payload);

      if (results) {
        res.writeHead(201).end(JSON.stringify(results));
      } else {
        res.writeHead(400).end("Não foi possível criar a tarefa.");
      }
    },
  },
  {
    method: "DELETE",
    url: buildRoutePath("/task/:id"),
    handler: (req, res) => {
      const { id } = req.params;
      database.delete(id);
      return res.writeHead(204).end();
    },
  },
  {
    method: "PUT",
    url: buildRoutePath("/task/:id"),
    handler: (req, res) => {
      const { id } = req.params;
      const status = req.body.status;
      database.editStatus(id, status);
      return res.writeHead(200).end();
    },
  },
];
