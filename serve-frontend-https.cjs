// const express = require("express");
// const path = require("path");
// const fs = require("fs");
// const https = require("https");

// const app = express();
// const PORT = 5173;

// // Load SSL certs from FRONTEND folder's ssl directory
// const sslPath = path.join(__dirname, "ssl");

// const options = {
//   key: fs.readFileSync(path.join(sslPath, "key.pem")),
//   cert: fs.readFileSync(path.join(sslPath, "cert.pem")),
// };

// // Serve dist folder
// app.use(express.static(path.join(__dirname, "dist")));



// app.get(/.*/, (req, res) => {
//   res.sendFile(path.join(__dirname, "build", "index.html"));
// });


// // Start HTTPS server
// https.createServer(options, app).listen(PORT, "0.0.0.0", () => {
//   console.log(`✅ HTTPS Frontend running at: https://122.165.58.206:${PORT}`);
// });





const express = require("express");
const path = require("path");
const fs = require("fs");
const https = require("https");

const app = express();
const PORT = 5173;

// Load SSL certs from FRONTEND folder's ssl directory
const sslPath = path.join(__dirname, "ssl");

const options = {
  key: fs.readFileSync(path.join(sslPath, "key.pem")),
  cert: fs.readFileSync(path.join(sslPath, "cert.pem")),
};

// Serve dist folder (Vite output)
app.use(express.static(path.join(__dirname, "dist")));

// Correct fallback for all routes (React / Vite SPA)
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

// Start HTTPS server
https.createServer(options, app).listen(PORT, "0.0.0.0", () => {
  console.log(`✅ HTTPS Frontend running at: https://122.165.58.206:${PORT}`);
});
