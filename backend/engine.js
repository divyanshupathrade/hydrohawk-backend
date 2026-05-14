const HISTORY_SIZE = 10;
let history = [];

// Expected consumption baseline in L/min
const EXPECTED_CONSUMPTION = 6; 

function calculateMovingAverage(dataKey) {
    if (history.length === 0) return EXPECTED_CONSUMPTION;
    const sum = history.reduce((acc, curr) => acc + curr[dataKey], 0);
    return sum / history.length;
}

function processData(currentData) {
    const { flowRate, pressure, timestamp } = currentData;
    let alerts = [];
    
    // Add current data to history to calculate moving average before anomaly detection
    history.push(currentData);
    if (history.length > HISTORY_SIZE) {
        history.shift();
    }

    const avgFlowRate = calculateMovingAverage('flowRate');
    const flowDeviation = flowRate - avgFlowRate;
    const flowDeviationPercentage = avgFlowRate > 0 ? (Math.abs(flowDeviation) / avgFlowRate) * 100 : 0;
    
    let waterLoss = 0;
    if (flowRate > EXPECTED_CONSUMPTION) {
        waterLoss = flowRate - EXPECTED_CONSUMPTION;
    }
    
    // Calculate rate of change
    let flowRateOfChange = 0;
    let pressureRateOfChange = 0;
    if (history.length > 1) {
        const prev = history[history.length - 2];
        flowRateOfChange = flowRate - prev.flowRate;
        pressureRateOfChange = prev.pressure - pressure; // positive means pressure drop
    }

    // 1. Detect Burst: sudden flow spike + sudden pressure drop
    if (flowRate > 20 && pressureRateOfChange > 5) {
        alerts.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            type: "Burst Detected",
            severity: "High",
            message: `Sudden spike in flow (${flowRate.toFixed(2)} L/min) accompanied by severe pressure drop. Pipeline burst likely!`,
            timestamp: timestamp || new Date().toISOString()
        });
    }
    
    // 2. Detect Leakage: Gradual flow increase + pressure drop
    else if (flowRateOfChange > 0 && flowRateOfChange < 10 && pressureRateOfChange > 1) {
        alerts.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            type: "Leakage Detected",
            severity: "Medium",
            message: `Gradual pressure drop with increasing flow. Potential leakage detected.`,
            timestamp: timestamp || new Date().toISOString()
        });
    }

    // 3. Detect Theft: High flow at unusual times
    // For demo purposes, we will trigger Theft if flow > 12 L/min but no huge pressure drop (like a burst)
    else if (flowRate > 12 && flowRate <= 20 && pressureRateOfChange < 3) {
        alerts.push({
             id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
             type: "Water Theft Suspected",
             severity: "High",
             message: `Unusual sustained high flow (${flowRate.toFixed(2)} L/min) detected without corresponding pressure loss. Potential unauthorized access.`,
             timestamp: timestamp || new Date().toISOString()
        });
    }
    
    // 4. Abnormal Usage
    else if (flowDeviationPercentage > 30 && flowRate > EXPECTED_CONSUMPTION + 1) {
         alerts.push({
             id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
             type: "Abnormal Usage",
             severity: "Low",
             message: `Flow rate deviation of ${flowDeviationPercentage.toFixed(1)}% from moving average detected.`,
             timestamp: timestamp || new Date().toISOString()
         });
    }

    return {
        processedData: {
            ...currentData,
            waterLoss: waterLoss > 0 ? parseFloat(waterLoss.toFixed(2)) : 0,
            avgFlowRate: parseFloat(avgFlowRate.toFixed(2))
        },
        newAlerts: alerts
    };
}

module.exports = {
    processData
};
