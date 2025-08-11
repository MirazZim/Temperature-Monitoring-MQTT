import  { useState, useEffect } from 'react';
import { FaWifi, FaSignal } from 'react-icons/fa';

const DeviceStatus = () => {
  const [isOnline, setIsOnline] = useState(false);
  const [lastSeen, setLastSeen] = useState(null);

  useEffect(() => {
    // In a real app, this would check device status via API or WebSocket
    // For demo, we'll simulate a device that checks in every 15 seconds
    const interval = setInterval(() => {
      setIsOnline(true);
      setLastSeen(new Date());
      
      // Simulate occasional disconnects
      if (Math.random() > 0.8) {
        setTimeout(() => {
          setIsOnline(false);
        }, 5000);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="device-status">
      <h2>Device Status</h2>
      <div className="status-indicator">
        <div className={`status-light ${isOnline ? 'online' : 'offline'}`}></div>
        <span>{isOnline ? 'Online' : 'Offline'}</span>
      </div>
      
      {isOnline ? (
        <div className="status-details">
          <p><FaWifi /> Connected to MQTT Broker</p>
          <p><FaSignal /> Signal: Strong</p>
        </div>
      ) : (
        <div className="status-details">
          <p>Device disconnected</p>
          {lastSeen && (
            <p>Last seen: {lastSeen.toLocaleTimeString()}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default DeviceStatus;