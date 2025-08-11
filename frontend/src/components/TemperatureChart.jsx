import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import io from 'socket.io-client';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const TemperatureChart = () => {
  const [temperatureData, setTemperatureData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await axios.get('/api/temperature');
        // Ensure we always get an array
        setTemperatureData(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(err);
        setTemperatureData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    const newSocket = io('http://localhost:5000', {
      withCredentials: true,
      transports: ['websocket']
    });

    setSocket(newSocket);

    newSocket.on('temperatureUpdate', (newTemp) => {
      setTemperatureData(prev => {
        // Ensure previous value is always an array
        const prevData = Array.isArray(prev) ? prev : [];
        return [newTemp, ...prevData.slice(0, 99)];
      });
    });

    return () => newSocket.close();
  }, []);

  // Create a safe array to work with
  const chartData = Array.isArray(temperatureData) ? temperatureData : [];
  
  // Extract values for min/max calculation
  const values = chartData.map(item => item.value).filter(val => typeof val === 'number');
  const minValue = values.length > 0 ? Math.min(...values) : 0;
  const maxValue = values.length > 0 ? Math.max(...values) : 30;

  const data = {
    labels: chartData.map(temp => 
      temp.created_at ? new Date(temp.created_at).toLocaleTimeString() : ''
    ).reverse(),
    datasets: [
      {
        label: 'Temperature (°C)',
        data: chartData.map(temp => temp.value).reverse(),
        fill: false,
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 2,
        tension: 0.1,
        pointRadius: 3
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        min: minValue - 2,
        max: maxValue + 2,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: 10,
        callbacks: {
          title: (tooltipItems) => {
            return `Temperature: ${tooltipItems[0].parsed.y}°C`;
          },
          label: (context) => {
            const index = context.dataIndex;
            // Handle reverse mapping safely
            const itemIndex = chartData.length - 1 - index;
            const item = chartData[itemIndex];
            if (item && item.created_at) {
              return new Date(item.created_at).toLocaleTimeString();
            }
            return '';
          }
        }
      }
    }
  };

  if (isLoading) {
    return <div>Loading temperature chart...</div>;
  }

  if (chartData.length === 0) {
    return <div>No temperature data available</div>;
  }

  return (
    <div className="chart-container">
      <h2>Temperature History</h2>
      <div className="chart-wrapper">
        <Line data={data} options={options} />
      </div>
    </div>
  );
};

export default TemperatureChart;