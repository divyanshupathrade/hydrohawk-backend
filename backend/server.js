const express = require('express');
const cors = require('cors');
const { processData } = require('./engine');

const app = express();
app.use(cors());
app.use(express.json());

let sensorDataStore = [];
let alertStore = [];
let simulationMode = 'Normal';

app.post('/api/sensor-data', (req, res) => {
    const data = req.body;
    const { processedData, newAlerts } = processData(data);
    
    sensorDataStore.push(processedData);
    if (sensorDataStore.length > 100) {
        sensorDataStore.shift();
    }
    
    if (newAlerts.length > 0) {
        alertStore = [...alertStore, ...newAlerts];
        // Keep only the latest 50 alerts
        if (alertStore.length > 50) {
             alertStore = alertStore.slice(-50);
        }
    }
    
    res.status(200).json({ success: true, message: "Data processed successfully" });
});

app.get('/api/sensor-data', (req, res) => {
    res.json(sensorDataStore);
});

app.get('/api/data', (req, res) => {
    res.json(sensorDataStore);
});

app.get('/api/alerts', (req, res) => {
    // Return latest first
    res.json([...alertStore].reverse());
});

// Endpoint to get and set simulation mode (for the simulator to poll, or frontend to set)
app.get('/api/simulation-mode', (req, res) => {
    res.json({ mode: simulationMode });
});

app.post('/api/simulation-mode', (req, res) => {
    const { mode } = req.body;
    if (['Normal', 'Leakage', 'Burst', 'Theft'].includes(mode)) {
        simulationMode = mode;
        res.json({ success: true, mode: simulationMode });
    } else {
        res.status(400).json({ success: false, message: 'Invalid mode' });
    }
});

app.post('/api/reset', (req, res) => {
    sensorDataStore = [];
    alertStore = [];
    simulationMode = 'Normal';
    res.json({ success: true, message: 'System reset' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`HydroHawk Backend running on port ${PORT}`);
});
