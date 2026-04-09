const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

// Optimal parameter ranges based on typical aquaculture norms
const OPTIMAL = {
    DO: { min: 5, max: 8 }, // Dissolved oxygen (mg/L)
    pH: { min: 6.5, max: 8.5 },
    temp: { min: 24, max: 30 }, // Celsius
    salinity: { min: 10, max: 20 }, // ppt
    turbidity: { min: 10, max: 50 }, // NTU
    ORP: { min: 150, max: 250 } // mV
};

// Current simulation state
let currentState = {
    DO: 6.5,
    pH: 7.2,
    temp: 28,
    salinity: 15,
    turbidity: 30,
    ORP: 200,
    relay_aerator: false,
    relay_motor: false,
    relay_feeder: false,
};

function generateValue(current, min, max, volatility) {
    let change = (Math.random() - 0.5) * volatility;
    let newValue = current + change;
    
    // Sometimes push it slowly out of bounds to trigger an alert
    if (Math.random() < 0.05) { // 5% chance to drift out
        let direction = Math.random() < 0.5 ? -1 : 1;
        newValue += direction * volatility * 5; 
    }
    
    // Hard limits just to keep it somewhat realistic
    if(newValue < min - (volatility * 10)) newValue = min - (volatility * 10);
    if(newValue > max + (volatility * 10)) newValue = max + (volatility * 10);
    
    return parseFloat(newValue.toFixed(2));
}

function updateSensors() {
    currentState.DO = generateValue(currentState.DO, OPTIMAL.DO.min, OPTIMAL.DO.max, 0.2);
    currentState.pH = generateValue(currentState.pH, OPTIMAL.pH.min, OPTIMAL.pH.max, 0.1);
    currentState.temp = generateValue(currentState.temp, OPTIMAL.temp.min, OPTIMAL.temp.max, 0.3);
    currentState.salinity = generateValue(currentState.salinity, OPTIMAL.salinity.min, OPTIMAL.salinity.max, 0.5);
    currentState.turbidity = generateValue(currentState.turbidity, OPTIMAL.turbidity.min, OPTIMAL.turbidity.max, 2.0);
    currentState.ORP = generateValue(currentState.ORP, OPTIMAL.ORP.min, OPTIMAL.ORP.max, 5.0);

    // Auto-correct logic if relays are supposed to be active (simulate Control Module)
    if(currentState.DO < OPTIMAL.DO.min) currentState.relay_aerator = true;
    if(currentState.DO >= OPTIMAL.DO.max - 1) currentState.relay_aerator = false;

    if(currentState.relay_aerator) {
        currentState.DO += 0.3; // aerator increases DO
    }
    
    return currentState;
}

wss.on('connection', function connection(ws) {
    console.log('Client connected to sensor simulator');
    
    // Send initial configuration
    ws.send(JSON.stringify({ type: 'config', optimal: OPTIMAL }));

    // Send data every 2 seconds
    const interval = setInterval(() => {
        const data = updateSensors();
        ws.send(JSON.stringify({ type: 'data', timestamp: new Date().toISOString(), ...data }));
    }, 2000);

    ws.on('message', function incoming(message) {
        try {
            const cmd = JSON.parse(message);
            console.log('Received command:', cmd);
            // Simulate user overriding a relay from the app/dashboard
            if(cmd.action === 'toggle_relay') {
                if(currentState.hasOwnProperty(`relay_${cmd.device}`)) {
                    currentState[`relay_${cmd.device}`] = cmd.state;
                    console.log(`Relay ${cmd.device} toggled to ${cmd.state}`);
                }
            }
        } catch(e) {
            console.log('Error parsing message', e);
        }
    });

    ws.on('close', () => {
        console.log('Client disconnected');
        clearInterval(interval);
    });
});

console.log('Sensor Simulator WebSocket Server running on ws://localhost:8080');
