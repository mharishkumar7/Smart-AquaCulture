let chart;
const MAX_DATA_POINTS = 30; // Longer tail for cinematic effect

let chartData = {
    labels: [],
    datasets: [{
        label: 'DO',
        borderColor: '#0066cc',
        borderWidth: 4,
        tension: 0.5, 
        pointRadius: 0, 
        pointHoverRadius: 8,
        pointBackgroundColor: '#002855',
        data: [],
        fill: 'start',
        backgroundColor: (context) => {
            const ctx = context.chart.ctx;
            const gradient = ctx.createLinearGradient(0, 0, 0, 500);
            gradient.addColorStop(0, 'rgba(0, 102, 204, 0.2)');
            gradient.addColorStop(1, 'rgba(0, 102, 204, 0.0)');
            return gradient;
        }
    }]
};

function initChart() {
    const ctx = document.getElementById('immersiveChart').getContext('2d');
    
    Chart.defaults.font.family = 'system-ui, -apple-system, sans-serif';
    Chart.defaults.color = '#5a6e85';

    chart = new Chart(ctx, {
        type: 'line',
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 0 // Disable internal animation to rely on live feed fluidity
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    titleFont: { size: 14, weight: '600' },
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: false
                }
            },
            scales: {
                x: {
                    display: false // Hide X axis completely for abstract look
                },
                y: {
                    display: false, // Hide Y axis completely
                    min: 0,
                    max: 10
                }
            },
            interaction: {
                mode: 'index',
                intersect: false,
            }
        }
    });
}

// WebSocket Connection & Local Fallback Simulator
let ws;
let optimalConfig = {
    DO: { min: 5, max: 8 },
    pH: { min: 6.5, max: 8.5 },
    temp: { min: 24, max: 30 },
    salinity: { min: 10, max: 20 },
    turbidity: { min: 10, max: 50 },
    ORP: { min: 150, max: 250 }
};

let localState = {
    DO: 6.5, pH: 7.2, temp: 28, salinity: 15, turbidity: 30, ORP: 200,
    relay_aerator: false, relay_motor: false, relay_feeder: false
};

function generateSimValue(current, min, max, vol) {
    let change = (Math.random() - 0.5) * vol;
    let newValue = current + change;
    if (Math.random() < 0.05) newValue += (Math.random() < 0.5 ? -1 : 1) * vol * 5;
    if(newValue < min - (vol*10)) newValue = min - (vol*10);
    if(newValue > max + (vol*10)) newValue = max + (vol*10);
    return parseFloat(newValue.toFixed(2));
}

function startLocalSimulation() {
    const connText = document.getElementById('connText');
    const connPulse = document.getElementById('connPulse');
    
    connText.innerText = 'Local Diagnostic Engine (No Server)';
    connPulse.style.backgroundColor = 'var(--accent-cyan)';
    connPulse.style.boxShadow = '0 0 10px var(--accent-cyan)';

    setInterval(() => {
        localState.DO = generateSimValue(localState.DO, optimalConfig.DO.min, optimalConfig.DO.max, 0.2);
        localState.pH = generateSimValue(localState.pH, optimalConfig.pH.min, optimalConfig.pH.max, 0.1);
        localState.temp = generateSimValue(localState.temp, optimalConfig.temp.min, optimalConfig.temp.max, 0.3);
        localState.salinity = generateSimValue(localState.salinity, optimalConfig.salinity.min, optimalConfig.salinity.max, 0.5);
        localState.turbidity = generateSimValue(localState.turbidity, optimalConfig.turbidity.min, optimalConfig.turbidity.max, 2.0);
        
        if(localState.DO < optimalConfig.DO.min) localState.relay_aerator = true;
        if(localState.DO >= optimalConfig.DO.max - 1) localState.relay_aerator = false;
        if(localState.relay_aerator) localState.DO += 0.3;

        updateDashboard(localState);
    }, 2000);
}

function connectSensor() {
    ws = new WebSocket('ws://localhost:8080');
    const connText = document.getElementById('connText');
    const connPulse = document.getElementById('connPulse');

    ws.onopen = () => {
        connText.innerText = 'Live Server Feed. Node 1.';
        connPulse.style.backgroundColor = 'var(--accent-cyan)';
    };

    ws.onmessage = (event) => {
        const payload = JSON.parse(event.data);
        if (payload.type === 'config') {
            optimalConfig = payload.optimal;
        } else if (payload.type === 'data') {
            updateDashboard(payload);
        }
    };

    ws.onerror = (err) => {
        console.log("WebSocket failed. Falling back to local simulation engine.");
    };

    ws.onclose = () => {
        // Fallback robustly without missing a beat
        startLocalSimulation();
        ws.onclose = null; // Prevent infinite retriggering in local mode
    };
}

function updateDashboard(data) {
    if(!optimalConfig) return;

    // Update DOM texts with precision
    document.getElementById('val-DO-main').innerText = data.DO.toFixed(1);
    document.getElementById('val-pH').innerText = data.pH.toFixed(1);
    document.getElementById('val-temp').innerText = data.temp.toFixed(1);
    document.getElementById('val-salinity').innerText = data.salinity.toFixed(1);
    document.getElementById('val-turbidity').innerText = data.turbidity.toFixed(0);

    // Evaluate Optimal Conditions for the Main Hero
    const doEl = document.getElementById('val-DO-main');
    if (data.DO < optimalConfig.DO.min) {
        doEl.className = 'text-gradient grad-alert';
    } else {
        doEl.className = 'text-gradient grad-navy-blue';
    }

    // Update relays
    updateRelay('aerator', data.relay_aerator);
    updateRelay('motor', data.relay_motor);
    updateRelay('feeder', data.relay_feeder);

    // Update Abstract Chart
    chartData.labels.push('');
    chartData.datasets[0].data.push(data.DO);

    if (chartData.labels.length > MAX_DATA_POINTS) {
        chartData.labels.shift();
        chartData.datasets[0].data.shift();
    }

    chart.update();
}

function updateRelay(device, isRunning) {
    document.getElementById(`toggle-${device}`).checked = isRunning;
    const icon = document.getElementById(`icon-${device}`);
    if(icon) {
        if(isRunning) {
            icon.classList.add(`running-${device}`);
        } else {
            icon.classList.remove(`running-${device}`);
        }
    }
}

function toggleRelay(device, state) {
    if(ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ action: 'toggle_relay', device: device, state: state }));
    } else {
        // Handle local diagnostic fallback
        localState[`relay_${device}`] = state;
        updateRelay(device, state);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initChart();
    connectSensor();
});
