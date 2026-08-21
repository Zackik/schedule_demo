const express = require('express');
const app = express();
const port = 3000;

app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>C++ Qt6 Project</title>
        <style>
          body { font-family: system-ui, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background-color: #0f172a; color: #f8fafc; text-align: center; }
          .container { max-width: 600px; padding: 2rem; background: #1e293b; border-radius: 12px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
          h1 { color: #38bdf8; }
          p { line-height: 1.6; color: #cbd5e1; }
          .highlight { color: #f472b6; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🛠️ C++ Qt6 Repository Ready</h1>
          <p>This repository has been successfully converted into a <strong>Native C++ Qt6 Desktop Application</strong>.</p>
          <p>Because it is a native application (C++), it cannot be rendered inside this web browser.</p>
          <p>To run the app, please click <span class="highlight">Export -> Download ZIP</span> in the top right corner, extract it to your computer, and compile it using CMake and Qt Creator.</p>
        </div>
      </body>
    </html>
  `);
});

app.listen(port, () => {
  console.log('Placeholder server listening on port ' + port);
});
