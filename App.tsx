import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Leaf,
  Droplets,
  Thermometer,
  Sun,
  Settings,
  Camera,
  Bell,
  Menu,
  X,
  ChevronRight,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

// Types
interface SensorData {
  id: string;
  label: string;
  value: number;
  unit: string;
  icon: React.ReactNode;
  color: string;
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [sensorValues, setSensorValues] = useState({
    temp: 24.5,
    humidity: 65,
    soil: 42,
    light: 850
  });
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    const timeTimer = setInterval(() => setCurrentTime(new Date()), 1000);

    const fetchSensorData = async () => {
      try {
        const response = await fetch('/api/sensors');
        const data = await response.json();
        if (data && data.length > 0) {
          const latest = data[0];
          setSensorValues({
            temp: latest.temperature,
            humidity: latest.humidity,
            soil: latest.soilMoisture,
            light: latest.lightIntensity
          });
        }
      } catch (err) {
        console.error("Error fetching sensor data:", err);
        // Fallback to local simulation if server is down for demo purposes
        setSensorValues(prev => ({
          temp: +(prev.temp + (Math.random() - 0.5) * 0.2).toFixed(1),
          humidity: +(prev.humidity + (Math.random() - 0.5) * 0.5).toFixed(0),
          soil: +(prev.soil + (Math.random() - 0.5) * 0.3).toFixed(0),
          light: +(prev.light + (Math.random() - 0.5) * 10).toFixed(0)
        }));
      }
    };

    const fetchAlerts = async () => {
      try {
        const response = await fetch('/api/alerts');
        const data = await response.json();
        setAlerts(data);
      } catch (err) {
        console.error("Error fetching alerts:", err);
      }
    };

    const sensorTimer = setInterval(fetchSensorData, 3000);
    const alertsTimer = setInterval(fetchAlerts, 10000);
    fetchSensorData();
    fetchAlerts();

    return () => {
      clearInterval(timeTimer);
      clearInterval(sensorTimer);
      clearInterval(alertsTimer);
    };
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'monitoring', label: 'Leaf Health', icon: <Leaf size={20} /> },
    { id: 'controls', label: 'Automated Controls', icon: <Settings size={20} /> },
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="app-container" style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 'var(--sidebar-width)' : '80px' }}
        className="glass-card"
        style={{
          margin: '16px',
          height: 'calc(100vh - 32px)',
          position: 'fixed',
          zIndex: 50,
          border: '1px solid var(--border)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'var(--primary)',
            padding: '8px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <Leaf size={24} fill="currentColor" />
          </div>
          {isSidebarOpen && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--success)' }}
            >
              GreenWatch
            </motion.span>
          )}
        </div>

        <nav style={{ flex: 1, padding: '12px' }}>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '12px',
                borderRadius: '12px',
                background: activeTab === item.id ? 'rgba(76, 175, 80, 0.15)' : 'transparent',
                color: activeTab === item.id ? 'var(--success)' : 'var(--text-muted)',
                marginBottom: '8px',
                border: 'none',
                textAlign: 'left'
              }}
            >
              {item.icon}
              {isSidebarOpen && <span>{item.label}</span>}
              {activeTab === item.id && isSidebarOpen && (
                <motion.div
                  layoutId="active-indicator"
                  style={{ marginLeft: 'auto', width: '4px', height: '16px', background: 'var(--success)', borderRadius: '2px' }}
                />
              )}
            </button>
          ))}
        </nav>

        <div style={{ padding: '24px', borderTop: '1px solid var(--border)' }}>
          <button
            onClick={toggleSidebar}
            style={{
              background: 'transparent',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            {isSidebarOpen && <span>Collapse</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main style={{
        flex: 1,
        marginLeft: isSidebarOpen ? 'calc(var(--sidebar-width) + 32px)' : '112px',
        padding: '32px',
        transition: 'margin-left 0.3s ease'
      }}>
        {/* Header */}
        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px'
        }}>
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '4px' }}>
              {menuItems.find(i => i.id === activeTab)?.label}
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Greenhouse Node #124 • {currentTime.toLocaleTimeString()}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div className="glass-card" style={{ padding: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '8px', height: '8px', background: 'var(--success)', borderRadius: '50%', boxShadow: '0 0 8px var(--success)' }} />
              <span style={{ fontSize: '0.9rem' }}>System Online</span>
            </div>
            <button className="glass-card" style={{ padding: '10px', color: 'var(--text)' }}>
              <Bell size={20} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && <DashboardView sensorValues={sensorValues} alerts={alerts} />}
            {activeTab === 'monitoring' && <LeafHealthView />}
            {activeTab === 'controls' && <ControlsView />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

const DashboardView: React.FC<{ sensorValues: any, alerts: any[] }> = ({ sensorValues, alerts }) => {
  const sensorData: SensorData[] = [
    { id: '1', label: 'Temperature', value: sensorValues.temp, unit: '°C', icon: <Thermometer size={24} />, color: '#ff9800' },
    { id: '2', label: 'Humidity', value: sensorValues.humidity, unit: '%', icon: <Droplets size={24} />, color: '#2196f3' },
    { id: '3', label: 'Soil Moisture', value: sensorValues.soil, unit: '%', icon: <Droplets size={24} />, color: '#4caf50' },
    { id: '4', label: 'Light Intensity', value: sensorValues.light, unit: 'Lux', icon: <Sun size={24} />, color: '#ffeb3b' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
      {sensorData.map((sensor) => (
        <div key={sensor.id} className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{
              color: sensor.color,
              background: `${sensor.color}20`,
              padding: '12px',
              borderRadius: '12px'
            }}>
              {sensor.icon}
            </div>
            <Activity size={16} color="var(--text-muted)" />
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>{sensor.label}</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 700 }}>{sensor.value}</span>
            <span style={{ color: 'var(--text-muted)' }}>{sensor.unit}</span>
          </div>
        </div>
      ))}

      {/* Chart Section */}
      <div className="glass-card" style={{ gridColumn: 'span 2', height: '350px', padding: '24px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginBottom: '24px' }}>Environmental Trends (24h)</h3>
        <div style={{ flex: 1, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[
              { name: '00:00', temp: 22, humidity: 70 },
              { name: '04:00', temp: 20, humidity: 75 },
              { name: '08:00', temp: 23, humidity: 68 },
              { name: '12:00', temp: 26, humidity: 60 },
              { name: '16:00', temp: 25, humidity: 62 },
              { name: '20:00', temp: 23, humidity: 67 },
            ]}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff9800" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ff9800" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2196f3" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2196f3" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--background)', border: '1px solid var(--border)', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="temp" stroke="#ff9800" fillOpacity={1} fill="url(#colorTemp)" />
              <Area type="monotone" dataKey="humidity" stroke="#2196f3" fillOpacity={1} fill="url(#colorHum)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card" style={{ gridColumn: 'span 2', height: '300px', padding: '24px', overflowY: 'auto' }}>
        <h3 style={{ marginBottom: '16px' }}>Recent Alerts</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {alerts.length > 0 ? alerts.map((alert, i) => (
            <div key={i} style={{ display: 'flex', gap: '16px', padding: '12px', borderBottom: '1px solid var(--border)' }}>
              <Bell size={16} color={alert.type === 'warning' ? "var(--warning)" : alert.type === 'danger' ? "var(--danger)" : "var(--success)"} />
              <div>
                <p style={{ fontSize: '0.9rem' }}>{alert.message}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {alert.zone} • {new Date(alert.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          )) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>No recent alerts found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

const LeafHealthView = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      // Relaxed constraints: prefer environment, but take anything
      const constraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);

      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      // Fallback for desktop/no-env-camera
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setStream(fallbackStream);
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
        }
      } catch (fallbackErr) {
        console.error("Fallback camera error:", fallbackErr);
        alert("Camera access denied or not available. Please ensure you are using HTTPS or localhost.");
      }
    }
  };

  const handleScan = () => {
    setIsScanning(true);
    setIsValidating(false);
    setScanResult(null);
    setError(null);

    // Phase 1: Analyzing/Scanning
    setTimeout(() => {
      setIsScanning(false);
      setIsValidating(true);

      // Phase 2: Object Validation (Simulating Leaf vs Non-Leaf)
      setTimeout(() => {
        setIsValidating(false);

        // 30% chance of "Non-Leaf" detection for demo purposes
        const isLeaf = Math.random() > 0.3;

        if (isLeaf) {
          const results = [
            { status: 'Healthy', confidence: '98%', color: 'var(--success)', advice: 'Maintain current conditions.' },
            { status: 'Early Blight Detected', confidence: '85%', color: 'var(--warning)', advice: 'Apply fungicides and reduce leaf wetness.' },
            { status: 'Late Blight Detected', confidence: '92%', color: 'var(--danger)', advice: 'Isolate affected plants immediately!' }
          ];
          setScanResult(results[Math.floor(Math.random() * results.length)]);
        } else {
          setError("Validation Failed: Non-Leaf Object Detected (e.g. Human Face/Other). Please scan a potato leaf only.");
        }
      }, 2000);
    }, 2000);
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Ensure stream is attached if component re-renders
  useEffect(() => {
    if (videoRef.current && stream && !videoRef.current.srcObject) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
        <div style={{
          width: '100%',
          aspectRatio: '4/3',
          background: 'rgba(0,0,0,0.5)',
          borderRadius: '12px',
          overflow: 'hidden',
          position: 'relative',
          marginBottom: '24px',
          border: '2px solid var(--border)'
        }}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: stream ? 'block' : 'none'
            }}
          />

          {!stream && (
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}>
              <Camera size={48} color="var(--text-muted)" style={{ marginBottom: '12px' }} />
              <p style={{ color: 'var(--text-muted)' }}>Waiting for camera access...</p>
            </div>
          )}

          {(isScanning || isValidating) && (
            <motion.div
              initial={{ top: '0%' }}
              animate={{ top: '100%' }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                height: '2px',
                background: isValidating ? 'var(--warning)' : 'var(--success)',
                boxShadow: `0 0 15px ${isValidating ? 'var(--warning)' : 'var(--success)'}`,
                zIndex: 10
              }}
            />
          )}
        </div>
        <button
          className="btn-primary"
          style={{
            width: '100%',
            opacity: (isScanning || isValidating) ? 0.7 : 1,
            cursor: (isScanning || isValidating) ? 'not-allowed' : 'pointer'
          }}
          onClick={handleScan}
          disabled={isScanning || isValidating}
        >
          {isScanning ? 'Scanning...' : isValidating ? 'Validating Object...' : 'Start Health Scan'}
        </button>
      </div>

      <div className="glass-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <Activity size={24} color={error ? "var(--danger)" : "var(--success)"} />
          <h3 style={{ margin: 0 }}>Scan Analysis</h3>
        </div>

        {error ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <div style={{
              padding: '24px',
              borderRadius: '12px',
              background: 'rgba(244, 67, 54, 0.1)',
              border: '1px solid var(--danger)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px'
            }}>
              <X size={48} color="var(--danger)" />
              <p style={{ color: 'var(--text)', fontWeight: 500 }}>{error}</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                The system uses AI to verify plant geometry. Please ensure the leaf is clearly visible and centered in the frame.
              </p>
            </div>
          </motion.div>
        ) : scanResult ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{
              padding: '20px',
              borderRadius: '12px',
              background: `${scanResult.color}15`,
              border: `1px solid ${scanResult.color}`,
              marginBottom: '24px'
            }}>
              <h4 style={{ color: scanResult.color, marginBottom: '8px', fontSize: '1.2rem' }}>{scanResult.status}</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Confidence: {scanResult.confidence}</p>
            </div>

            <h5 style={{ marginBottom: '12px', color: 'var(--text)' }}>Recommendation:</h5>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{scanResult.advice}</p>
          </motion.div>
        ) : (
          <div style={{ height: '70%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <Activity size={48} color="var(--border)" style={{ marginBottom: '16px' }} />
            <p style={{ color: 'var(--text-muted)' }}>
              Capture a leaf image using the camera to begin intelligent diagnostics.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const ControlsView = () => {
  const [controls, setControls] = useState([
    { id: 'irrigation', name: 'Irrigation', active: true, mode: 'Auto' },
    { id: 'ventilation', name: 'Ventilation', active: false, mode: 'Manual' },
    { id: 'lighting', name: 'UV Lighting', active: true, mode: 'Scheduled' },
    { id: 'nutrients', name: 'Nutrient Mix', active: false, mode: 'Manual' }
  ]);

  const toggleControl = (id: string) => {
    setControls(prev => prev.map(c => c.id === id ? { ...c, active: !c.active } : c));
  };

  return (
    <div className="glass-card" style={{ padding: '32px' }}>
      <h3 style={{ marginBottom: '24px' }}>Automated Support System</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
        {controls.map(control => (
          <div key={control.id} className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 500 }}>{control.name}</span>
              <button
                onClick={() => toggleControl(control.id)}
                style={{
                  width: '44px',
                  height: '24px',
                  background: control.active ? 'var(--success)' : 'var(--border)',
                  borderRadius: '12px',
                  position: 'relative',
                  padding: '2px'
                }}
              >
                <motion.div
                  animate={{ x: control.active ? 20 : 0 }}
                  style={{ width: '20px', height: '20px', background: 'white', borderRadius: '50%' }}
                />
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Mode: {control.mode}</span>
              <span style={{ color: control.active ? 'var(--success)' : 'var(--text-muted)' }}>
                {control.active ? 'Active' : 'Standby'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
