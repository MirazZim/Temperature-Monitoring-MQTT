import { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { FaThermometerHalf } from 'react-icons/fa';

const CurrentTemperature = () => {
  const [currentTemp, setCurrentTemp] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const fetchLatestTemp = async () => {
      try {
        const res = await axios.get('/api/temperature/latest');
        // Handle case where no data exists
        setCurrentTemp(res.data || null);
      } catch (err) {
        console.error(err);
        setCurrentTemp(null);
      }
    };

    fetchLatestTemp();

  const newSocket = io('http://localhost:5000', {
  withCredentials: true,
  transports: ['websocket'] // Force WebSocket transport
});

    newSocket.on('temperatureUpdate', (newTemp) => {
      setCurrentTemp(newTemp);
    });

    return () => newSocket.close();
  }, []);

  return (
    <div className="current-temp">
      <h2><FaThermometerHalf /> Current Temperature</h2>
      {currentTemp ? (
        <div className="temp-display">
          <div className="temp-value">
            {typeof currentTemp.value === 'number' 
              ? currentTemp.value.toFixed(1) 
              : 'N/A'} °C
          </div>
          <div className="temp-meta">
            <p>Location: {currentTemp.location || 'N/A'}</p>
            <p>Last updated: {
              currentTemp.created_at 
                ? new Date(currentTemp.created_at).toLocaleTimeString() 
                : 'N/A'
            }</p>
          </div>
        </div>
      ) : (
        <p>No temperature data available</p>
      )}
    </div>
  );
};

export default CurrentTemperature;