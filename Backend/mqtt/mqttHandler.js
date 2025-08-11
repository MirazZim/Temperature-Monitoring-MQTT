const mqtt = require('mqtt');
const Temperature = require('../models/Temperature');

class MqttHandler {
  constructor(io) {
    this.io = io;
    this.mqttClient = null;
    this.host = process.env.MQTT_HOST || 'mqtt://broker.hivemq.com';
    this.simulationInterval = null;
  }
  
  connect() {
    this.mqttClient = mqtt.connect(this.host);

    this.mqttClient.on('error', (err) => {
      console.log(err);
    });

    this.mqttClient.on('connect', () => {
      console.log('MQTT client connected');
      this.mqttClient.subscribe('home/temperature', { qos: 0 });

      // Start simulation if enabled
      if (process.env.SIMULATE_SENSOR === 'true') {
        console.log('Starting temperature simulation');
        this.startSimulation();
      }
    });

    this.mqttClient.on('message', async (topic, message) => {
      console.log(`Received message on ${topic}: ${message.toString()}`);
      
      if (topic === 'home/temperature') {
        try {
          const tempValue = parseFloat(message.toString());
          const newTemp = await Temperature.create({
            value: tempValue,
            location: 'living-room'
          });
          
          // Emit to all connected clients via Socket.io
          if (this.io) {
            this.io.emit('temperatureUpdate', {
              id: newTemp.insertId,
              value: tempValue,
              location: 'living-room',
              created_at: new Date()
            });
          }
          console.log('Temperature saved to DB');
        } catch (err) {
          console.error('Error saving temperature:', err);
        }
      }
    });

    this.mqttClient.on('close', () => {
      console.log('MQTT client disconnected');
      this.stopSimulation();
    });
  }

  // ADDED: Start simulation method
  startSimulation() {
    if (this.simulationInterval) {
      console.log('Simulation already running');
      return;
    }
    
    // Start publishing simulated temperatures
    this.simulationInterval = setInterval(() => {
      if (!this.mqttClient.connected) {
        console.log('MQTT client not connected, skipping simulation publish');
        return;
      }
      
      // Generate random temperature between 18-32°C
      const tempValue = (Math.random() * 14 + 18).toFixed(2);
      
      // Publish to the same topic we're subscribed to
      this.mqttClient.publish('home/temperature', tempValue.toString());
      
      console.log(`Published simulated temperature: ${tempValue}°C`);
    }, 10000); // Every 10 seconds
  }

  // ADDED: Stop simulation method
  stopSimulation() {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
      console.log('Temperature simulation stopped');
    }
  }
}

module.exports = MqttHandler;