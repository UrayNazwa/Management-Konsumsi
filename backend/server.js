const http = require('http');
const handleRoute = require('./routes/router');
const { handleCors } = require('./config/response');

const PORT = 3000;

const server = http.createServer(async (req, res) => {
  if (handleCors(req, res)) {
    return;
  }

  await handleRoute(req, res);
});

server.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
