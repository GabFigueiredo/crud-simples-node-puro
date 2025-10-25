import csv from "csv-parser";
import fs from "node:fs";
import { stringify } from "csv-stringify";

const databasePath = new URL("./data.csv", import.meta.url);

export class Database {
  #database = [];

  #persist() {
    const output = fs.createWriteStream(databasePath);
    const stringfier = stringify({
      header: true,
      columns: ["id", "name", "status"],
    });

    stringfier.pipe(output);

    this.#database.forEach((row) => {
      stringfier.write({ id: row.id, name: row.name, status: row.status });
    });

    stringfier.end();
  }

  constructor() {
    const result = [];

    const readStream = fs.createReadStream(databasePath);
    const parser = csv();

    // trate erro do readStream (arquivo não existe, permissão, etc)
    readStream.on("error", (err) => {
      console.error("Erro ao abrir o arquivo CSV:", err.message);
      console.log("Criando um novo arquivo data.csv...");

      // Cria um arquivo vazio com o cabeçalho
      fs.writeFile(databasePath, "id,name,status\n", (error) => {
        if (error) {
          console.error("Erro ao criar o arquivo:", error.message);
        } else {
          console.log("✅ Arquivo data.csv criado com sucesso!");
        }
      });
    });

    // trate erro do parser (formato inválido, etc)
    parser.on("error", (err) => {
      console.error("Erro no parser CSV:", err.message);
    });

    readStream
      .pipe(parser)
      .on("data", (data) => result.push(data))
      .on("end", () => {
        this.#database = result;
        console.log("Banco carregado:", this.#database);
      });
  }

  select() {
    const data = this.#database;

    return data;
  }

  selectById(id) {
    return this.#database.find((task) => task.id === id);
  }

  insert(data) {
    if (!data) {
      return;
    }

    if (Array.isArray(this.#database)) {
      this.#database.push(data);
    } else {
      this.#database = [data];
    }

    this.#persist();
    return data;
  }

  delete(id) {
    const indexToRemove = this.#database.findIndex((e) => e.id === id);
    if (indexToRemove > -1) {
      this.#database.splice(indexToRemove, 1);
      this.#persist();
    } else {
      console.error("Id não encontrado");
    }
  }

  editStatus(id, status) {
    const indexToEdit = this.#database.findIndex((e) => e.id === id);
    if (indexToEdit > -1) {
      this.#database[indexToEdit].status = status;
      this.#persist();
    } else {
      console.error("Id não foi encontrado.");
    }
  }
}
