# Smart AquaCulture
> Revolutionizing fish farming through data, analytics, and automation.

## Overview
In the current trend, fish farmers are manually taking care of their ponds without knowing critical parameters like Dissolved Oxygen (DO), pH, Temperature, Salinity, Turbidity, and ORP. This forces them to run massive motors continuously just to ensure "safe" water cycling, wasting electricity and risking fish lives due to unexpected anomalies. 

**Smart AquaCulture** is a three-module ecosystem designed to make fish farming predictable, optimal, and strictly automated. 

## The Three Modules
1. **Module 1: Sensing**
   - Precise probes read accurate water levels.
2. **Module 2: Control**
   - An Arduino UNO streams data to an ESP32 micro-controller, which pings a Node.js server. The data gets evaluated against pre-defined optimal ranges and sends Push Notifications to the user via a Firebase-powered Flutter mobile app.
3. **Module 3: Automation**
   - When alerts trigger and go unnoticed, the server issues emergency relay interventions (e.g. Aerators, Water Motors, Feeders) entirely over the network, bringing the ecosystem back to an optimal, thriving state.

## Getting Started (Web Dashboard)

This repository contains the premium Web Dashboard interface to visualize the real-time node outputs, along with a mock sensor simulator that demonstrates the live WebSocket feed.

### Prerequisites
- Node.js (v14+)

### Running Locally
1. **Start the Sensor Simulator Backend:**
   ```bash
   cd sensor
   npm install
   npm start
   ```
   *The simulator will boot on `ws://localhost:8080` broadcasting randomized realistic aquaculture node data.*

2. **Open the Dashboard:**
   Simply open `index.html` in your favorite modern browser. No web server required for the frontend static files!

## Pages Included
- `index.html`: The real-time chart Dashboard showing system health, alerts, and manual relay overrides.
- `workflow.html`: An interactive, scroll-based explanation of the architectural flow using GSAP animations.
- `about.html`: Pitch, core pain points, and current global/national market metrics.

## Tech Stack
- Frontend: Vanilla HTML, CSS (Glassmorphism & Variables), Javascript, Chart.js, GSAP ScrollTrigger
- Backend (Simulator): Node.js & `ws` WebSockets.

---
*Created carefully to combine robust agriculture solutions with premium modern web aesthetics.*
