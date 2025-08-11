require('dotenv').config();

const app = require('./app');
const http = require('http');
const server = http.createServer(app);
const io = require('socket.io')(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});
const MqttHandler = require('./mqtt/mqttHandler');

const PORT = process.env.APP_PORT || 5000;

// Initialize MQTT and pass Socket.io instance
const mqttClient = new MqttHandler(io);
mqttClient.connect();

// Clean up simulation on exit
process.on('SIGINT', () => {
  mqttClient.stopSimulation();
  process.exit();
});


io.on('connection', (socket) => {
  console.log('New client connected');
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

server.listen(PORT, () => console.log(`Server started on port ${PORT}`));