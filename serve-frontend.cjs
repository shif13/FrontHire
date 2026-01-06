const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

const publicPath = path.join(__dirname, "dist");

app.use(express.static(publicPath));

// Express v5 catch-all route fix
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

// app.listen(PORT, () => {
//   console.log(`Frontend running at http://localhost:${PORT}`);
// });

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Frontend running at http://0.0.0.0:${PORT}`);
});
