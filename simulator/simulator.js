
const fs = require('fs');
const path = require('path');

// ==========================================
// 1. LOAD CONFIGURATION
// ==========================================

const envPath = path.join(__dirname, '.env');

if (!fs.existsSync(envPath)) {
  throw new Error('Missing .env file in simulator folder');
}

const env = {};

fs.readFileSync(envPath, 'utf8')
  .split(/\r?\n/)
  .forEach(line => {
    const index = line.indexOf('=');
    if (index > 0) {
      env[line.slice(0, index).trim()] =
        line.slice(index + 1).trim();
    }
  });

const API_URL = env.API_URL || 'http://localhost:3000';

const TOKEN = env.API_TOKEN;

const SIMULATION_INTERVAL_MS = Number(
  env.SIMULATION_INTERVAL_MS || 5000
);

if (!TOKEN || TOKEN === 'PASTE_YOUR_FRESH_ADMIN_TOKEN_HERE') {
  throw new Error('Please configure API_TOKEN in simulator/.env');
}

if (
  !Number.isInteger(SIMULATION_INTERVAL_MS) ||
  SIMULATION_INTERVAL_MS < 1000
) {
  throw new Error('SIMULATION_INTERVAL_MS must be an integer >= 1000');
}

const headers = {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${TOKEN}`,
};

// ==========================================
// 2. SENSOR TYPES
// ==========================================

const SENSOR_TYPES = [
  'SOIL_MOISTURE',
  'AIR_TEMPERATURE',
  'AIR_HUMIDITY',
  'WATER_FLOW',
  'RESERVOIR_LEVEL',
];

// ==========================================
// 3. DEFINE 20 VIRTUAL SENSORS
// ==========================================

const definitions = [];

for (const type of SENSOR_TYPES) {
  const prefix = type.replace(/_/g, '-');

  for (let i = 1; i <= 4; i++) {
    definitions.push({
      name: `${type} Sensor ${String(i).padStart(2, '0')}`,
      serialNumber: `SIM-${prefix}-${String(i).padStart(3, '0')}`,
      type,
    });
  }
}

// ==========================================
// 4. API REQUEST HELPER
// ==========================================

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      `${options.method || 'GET'} ${endpoint}: ${response.status} ${JSON.stringify(data)}`
    );
  }

  return data;
}

// ==========================================
// 5. INITIALIZE SENSORS
// ==========================================

async function initializeSensors() {
  console.log('\nInitializing virtual sensors...');

  const zones = await request('/zones');

  if (!Array.isArray(zones)) {
    throw new Error('Unexpected response from GET /zones');
  }

  const activeZones = zones
    .filter(zone => zone.isActive)
    .sort((a, b) => a.id - b.id);

  if (activeZones.length < 3) {
    throw new Error('At least 3 active zones are required');
  }

  const selectedZones = activeZones.slice(0, 3);

  console.log('\nSelected zones:');

  selectedZones.forEach(zone => {
    console.log(`- ${zone.name} (ID ${zone.id})`);
  });

  const sensors = await request('/sensors');

  if (!Array.isArray(sensors)) {
    throw new Error('Unexpected response from GET /sensors');
  }

  const virtualSensors = [];

  for (let index = 0; index < definitions.length; index++) {
    const definition = definitions[index];
    const targetZone = selectedZones[index % selectedZones.length];

    let sensor;

    // IMPORTANT:
    // Reuse the original soil sensor first.
    if (
      definition.type === 'SOIL_MOISTURE' &&
      definition.serialNumber === 'SIM-SOIL-MOISTURE-001'
    ) {
      sensor = sensors.find(
        item => item.serialNumber === 'AGR-SOIL-001'
      );
    }

    // Otherwise, search using the simulator serial number.
    if (!sensor) {
      sensor = sensors.find(
        item => item.serialNumber === definition.serialNumber
      );
    }

    // Create only if no existing sensor was found.
    if (!sensor) {
      const payload = {
        name: definition.name,
        serialNumber: definition.serialNumber,
        type: definition.type,
        zoneId: targetZone.id,
      };

      sensor = await request('/sensors', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      console.log(
        `Created: ${sensor.name} | Sensor ID: ${sensor.id} | Zone: ${targetZone.name}`
      );
    } else {
      console.log(
        `Already exists: ${sensor.name} | Sensor ID: ${sensor.id}`
      );
    }

    virtualSensors.push(sensor);
  }

  console.log(
    `\nTotal virtual sensors ready: ${virtualSensors.length}`
  );

  return virtualSensors;
}

// ==========================================
// 6. RANDOM VALUE GENERATOR
// ==========================================

function randomBetween(min, max) {
  return Number(
    (Math.random() * (max - min) + min).toFixed(2)
  );
}

// ==========================================
// 7. GENERATE NORMAL / ABNORMAL READINGS
// ==========================================

function generateReading(type, abnormal) {
  switch (type) {
    case 'SOIL_MOISTURE':
      return {
        value: abnormal
          ? randomBetween(5, 15)
          : randomBetween(35, 65),
        unit: '%',
      };

    case 'AIR_TEMPERATURE':
      return {
        value: abnormal
          ? randomBetween(40, 48)
          : randomBetween(18, 32),
        unit: '°C',
      };

    case 'AIR_HUMIDITY':
      return {
        value: abnormal
          ? randomBetween(5, 20)
          : randomBetween(40, 75),
        unit: '%',
      };

    case 'WATER_FLOW':
      return {
        value: abnormal
          ? randomBetween(25, 40)
          : randomBetween(2, 12),
        unit: 'L/min',
      };

    case 'RESERVOIR_LEVEL':
      return {
        value: abnormal
          ? randomBetween(2, 12)
          : randomBetween(35, 90),
        unit: '%',
      };

    default:
      throw new Error(`Unknown sensor type: ${type}`);
  }
}

// ==========================================
// 8. SEND TELEMETRY
// ==========================================

let cycle = 0;

async function sendReadings(sensors) {
  cycle++;

  console.log(`\n========== CYCLE ${cycle} ==========`);

  for (let index = 0; index < sensors.length; index++) {
    const sensor = sensors[index];

    const disconnected = (cycle + index) % 17 === 0;

    if (disconnected) {
      console.log(
        `DISCONNECTED | ${sensor.name} | No reading sent`
      );
      continue;
    }

    const abnormal = (cycle + index) % 11 === 0;
    const reading = generateReading(sensor.type, abnormal);

    try {
      await request('/telemetry', {
        method: 'POST',
        body: JSON.stringify({
          sensorId: sensor.id,
          value: reading.value,
          unit: reading.unit,
        }),
      });

      console.log(
        `${abnormal ? 'ABNORMAL' : 'NORMAL'} | ${sensor.name} | ${reading.value} ${reading.unit}`
      );
    } catch (error) {
      console.error(
        `ERROR ${sensor.name}: ${error.message}`
      );
    }
  }
}

// ==========================================
// 9. START SIMULATOR
// ==========================================

async function main() {
  try {
    const sensors = await initializeSensors();

    console.log('\nSimulator started.');
    console.log(
      `Simulation interval: ${SIMULATION_INTERVAL_MS} ms`
    );
    console.log('Press CTRL+C to stop.');

    await sendReadings(sensors);

    setInterval(() => {
      sendReadings(sensors).catch(error => {
        console.error(
          'Simulation cycle failed:',
          error.message
        );
      });
    }, SIMULATION_INTERVAL_MS);

  } catch (error) {
    console.error(
      '\nSimulator initialization failed:',
      error.message
    );

    process.exitCode = 1;
  }
}

main();
