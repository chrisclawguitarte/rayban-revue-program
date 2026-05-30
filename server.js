var http = require("http");
var fs = require("fs");
var path = require("path");

var root = __dirname;
var preferredPort = Number(process.env.PORT || 8099);
var types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png"
};

function serveFile(response, filePath) {
  fs.readFile(filePath, function (error, data) {
    if (error) {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }
    response.writeHead(200, {
      "content-type": types[path.extname(filePath)] || "application/octet-stream",
      "cache-control": "no-store"
    });
    response.end(data);
  });
}

function createServer(port) {
  var server = http.createServer(function (request, response) {
    var cleanPath = decodeURIComponent(request.url.split("?")[0]);
    if (cleanPath === "/") {
      cleanPath = "/index.html";
    }
    var filePath = path.join(root, cleanPath);
    if (!filePath.startsWith(root)) {
      response.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
      response.end("Forbidden");
      return;
    }
    serveFile(response, filePath);
  });

  server.on("error", function (error) {
    if (error.code === "EADDRINUSE" && port < preferredPort + 20) {
      createServer(port + 1);
      return;
    }
    throw error;
  });

  server.listen(port, function () {
    console.log("The Revue Program app listening at http://localhost:" + port + "/");
  });
}

createServer(preferredPort);
