/**
 * Passenger/CloudLinux Custom Server
 *
 * This custom server strips the /minisaas prefix from incoming request URLs
 * before passing them to the Next.js handler. This allows the app to be
 * served under a subpath (https://statichex.dev/minisaas) without using
 * Next.js basePath, which conflicts with NextAuth's URL parsing.
 *
 * Passenger provides PORT via environment variable automatically.
 */

const http = require("http");
const path = require("path");

process.env.NODE_ENV = "production";

const nextPath = require.resolve("next");
const { NextServer } = require(path.join(path.dirname(nextPath), "dist/server/next-server.js"));

const PREFIX = "/minisaas";

const app = new NextServer({
  dir: __dirname,
  dev: false,
  hostname: "0.0.0.0",
  port: parseInt(process.env.PORT || "3000", 10),
  customServer: true,
  conf: {
    assetPrefix: PREFIX,
  },
});

const handler = app.getRequestHandler();

app.prepare().then(() => {
  const server = http.createServer((req, res) => {
    // Strip the /minisaas prefix so Next.js sees root-relative paths
    if (req.url && req.url.startsWith(PREFIX)) {
      req.url = req.url.slice(PREFIX.length) || "/";
    }
    handler(req, res);
  });

  const port = parseInt(process.env.PORT || "3000", 10);
  server.listen(port, "0.0.0.0", () => {
    console.log(`> Ready on port ${port}`);
  });
});
