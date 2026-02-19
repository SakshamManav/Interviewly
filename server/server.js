const http = require('http')
const app = require('./index');
const { setupSocket } = require('./sockets/socket');
const PORT = process.env.PORT || 3001;

const server = http.createServer(app);

setupSocket(server);

server.listen(PORT, '0.0.0.0', ()=>{
    console.log(`Server is running on http://0.0.0.0:${PORT}`)
    console.log(`Network access: http://192.168.29.16:${PORT}`)
})