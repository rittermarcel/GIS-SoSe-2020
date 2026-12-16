import * as Http from "http";
import * as Url from "url";
import * as Mongo from "mongodb";
export namespace endprojekt {

      let bestellungen: Mongo.Collection;
      const databaseUrl = process.env.MONGODB_URI;
      if (!databaseUrl)
        throw new Error("Set MONGODB_URI before starting the server.");
      console.log("Starting server");
      //Port Number wird unter port gespeichert
      let port: number = Number(process.env.PORT);
      //Wenn port nicht erreichbar, wird Wert 8100 vergeben
      if (!port)
        port = 8100;

    //Server und Listener erstellen
      let server: Http.Server = Http.createServer();
      server.addListener("request", handleRequest);
      server.addListener("listening", handleListen);
      connectToDatabase(databaseUrl)
        .then(() => server.listen(port))
        .catch(() => {
          console.error("Could not connect to MongoDB.");
          process.exitCode = 1;
        });
    
      async function connectToDatabase(_url: string): Promise<void> {
        let mongoClient: Mongo.MongoClient = new Mongo.MongoClient(_url);
        await mongoClient.connect();

        bestellungen = mongoClient.db("Eisdiele").collection("bestellungen");
        console.log("Database connection ", bestellungen != undefined);
    }




      function handleListen(): void {
        console.log("Listening");
      }
      //Server Daten erhalten
      async function handleRequest(_request: Http.IncomingMessage, _response: Http.ServerResponse): Promise <void> {
        console.log("I hear voices!");
    
        _response.setHeader("content-type", "text/html; charset=utf-8");
        _response.setHeader("Access-Control-Allow-Origin", "*");
    
        if (_request.url) {
          let url: Url.UrlWithParsedQuery = Url.parse(_request.url, true);
          let pfad: string | null = url.pathname;
          if (pfad == "/bestellen") {
          bestellungen.insertOne(url.query);
          } else if (pfad == "/holen") {
            _response.write(JSON.stringify(await bestellungen.find().toArray()));
          } else if (pfad == "/statuswechsel") {
            bestellungen.updateOne({Lieferstatus: "Ausstehend"}, {$set: {Lieferstatus: "Versendet"}});
          } else if (pfad == "/clear") {
            bestellungen.drop();
          }
        }
    
        _response.end();
      }
    }