"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Aufgabe11 = void 0;
const Http = require("http");
const Url = require("url");
const Mongo = require("mongodb");
var Aufgabe11;
(function (Aufgabe11) {
    let studentList;
    const databaseUrl = process.env.MONGODB_URI;
    if (!databaseUrl)
        throw new Error("Set MONGODB_URI before starting the server.");
    console.log("Starting server");
    //Port Number wird unter port gespeichert
    let port = Number(process.env.PORT);
    //Wenn port nicht erreichbar, wird Wert 8100 vergeben
    if (!port)
        port = 8100;
    //Server und Listener erstellen
    let server = Http.createServer();
    server.addListener("request", handleRequest);
    server.addListener("listening", handleListen);
    connectToDatabase(databaseUrl)
        .then(() => server.listen(port))
        .catch(() => {
        console.error("Could not connect to MongoDB.");
        process.exitCode = 1;
    });
    async function connectToDatabase(_url) {
        let mongoClient = new Mongo.MongoClient(_url);
        await mongoClient.connect();
        studentList = mongoClient.db("Test").collection("Students");
        console.log("Database connection ", studentList != undefined);
    }
    function handleListen() {
        console.log("Listening");
    }
    //Server Daten erhalten
    async function handleRequest(_request, _response) {
        _response.setHeader("content-type", "text/html; charset=utf-8");
        _response.setHeader("Access-Control-Allow-Origin", "*");
        if (_request.url) {
            let url = Url.parse(_request.url, true);
            if (url.pathname == "/senden")
                studentList.insertOne(url.query);
            else if (url.pathname == "/holen") {
                _response.write(JSON.stringify(await studentList.find().toArray()));
            }
        }
        _response.end();
    }
})(Aufgabe11 || (exports.Aufgabe11 = Aufgabe11 = {}));
//# sourceMappingURL=server.js.map