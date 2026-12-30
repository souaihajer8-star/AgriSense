
const fs = require('fs');
const path = require('path');

// Load local configuration
const envPath = path.join(__dirname, '.env');

if (!fs.existsSync(envPath)) {
  throw new Error('Missing .env file in simulator folder');
}

const env = {};

fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach(line => {
  const index = line.indexOf('=');
  if (index > 0) {
    env[line.slice(0, index).trim()] = line.slice(index + 1).trim();
  }
});

const API_URL = env.API_URL || 'http://localhost:3000';
const TOKEN = env.API_TOKEN;

if (!TOKEN || TOKEN === 'PASTE_YOUR_FRESH_ADMIN_TOKEN_HERE') {
  throw new Error('Please configure API_TOKEN in simulator/.env');
}

const headers = {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${TOKEN}`,
};

const SENSOR_TYPES = [
  'SOIL_MOISTURE',
  'AIR_TEMPERATURE',
  'AIR_HUMIDITY',
  'WATER_FLOW',
  'RESERVOIR_LEVEL',
];

// 20 virtual sensors: 4 of each type.
// The first one reuses our existing sensor.
const definitions = [
  {
    name: 'Soil Sensor 01',
    serialNumber: 'AGR-SOIL-001',
    type: 'SOIL_MOISTURE',
    existing: true,
  },
];

for (const type of SENSOR_TYPES) {
  const prefix = type.replaceAll('_', '-');

  const alreadyDefined = definitions.filter(s => s.type === type).length;

  for (let i = alreadyDefined + 1; i <= 4; i++) {
    definitions.push({
      name: `${type} Sensor ${String(i).padStart(2, '0')}`,
      serialNumber: `SIM-${prefix}-${String(i).padStart(3, '0')}`,
      type,
    });
  }
}

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      `${options.method || 'GET'} ${endpoint}: ${response.status} ${JSON.stringify(data)}`
    );
  }

  return data;
}

async function initializeSensors() {
  console.log('\nInitializing virtual sensors...');

  let sensors = await request('/sensors');

  if (!Array.isArray(sensors)) {
    throw new Error('Unexpected response from GET /sensors');
  }

  for (const definition of definitions) {
    let sensor = sensors.find(
      item => item.serialNumber === definition.serialNumber
    );

    if (!sensor) {
      const payload = {
        name: definition.name,
        serialNumber: definition.serialNumber,
        type: definition.type,
        zoneId: 1,
      };

      sensor = await request('/sensors', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      console.log(`Created: ${sensor.name} (ID ${sensor.id})`);
      sensors.push(sensor);
    } else {
      console.log(`Already exists: ${sensor.name} (ID ${sensor.id})`);
    }
  }

  const virtualSensors = definitions.map(definition =>
    sensors.find(item => item.serialNumber === definition.serialNumber)
  );

  if (virtualSensors.some(sensor => !sensor)) {
    throw new Error('Some sensors could not be initialized');
  }

  console.log(`\nTotal virtual sensors ready: ${virtualSensors.length}`);

  return virtualSensors;
}

function randomBetween(min, max) {
  return Number((Math.random() * (max - min) + min).toFixed(2));
}

function generateReading(type, abnormal) {
  switch (type) {
    case 'SOIL_MOISTURE':
      return {
        value: abnormal ? randomBetween(5, 15) : randomBetween(35, 65),
        unit: '%',
      };

    case 'AIR_TEMPERATURE':
      return {
        value: abnormal ? randomBetween(40, 48) : randomBetween(18, 32),
        unit: '°C',
      };

    case 'AIR_HUMIDITY':
      return {
        value: abnormal ? randomBetween(5, 20) : randomBetween(40, 75),
        unit: '%',
      };

    case 'WATER_FLOW':
      return {
        value: abnormal ? randomBetween(25, 40) : randomBetween(2, 12),
        unit: 'L/min',
      };

    case 'RESERVOIR_LEVEL':
      return {
        value: abnormal ? randomBetween(2, 12) : randomBetween(35, 90),
        unit: '%',
      };

    default:
      throw new Error(`Unknown sensor type: ${type}`);
  }
}

let cycle = 0;

async function sendReadings(sensors) {
  cycle++;

  console.log(`\n--- Simulation cycle ${cycle} ---`);

  for (let index = 0; index < sensors.length; index++) {
    const sensor = sensors[index];

    // Simulate temporary communication loss.
    // The backend offline detector will be implemented separately.
    const disconnected = (cycle + index) % 17 === 0;

    if (disconnected) {
      console.log(`DISCONNECTED: ${sensor.name} (no reading sent)`);
      continue;
    }

    // Some cycles generate abnormal synthetic values.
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
      console.error(`ERROR ${sensor.name}: ${error.message}`);
    }
  }
}

async function main() {
  try {
    const sensors = await initializeSensors();

    console.log('\nSimulator started. Press CTRL+C to stop.');

    await sendReadings(sensors);

    setInterval(() => {
      sendReadings(sensors).catch(error => {
        console.error('Simulation cycle failed:', error.message);
      });
    }, 5000);
  } catch (error) {
    console.error('\nSimulator initialization failed:', error.message);
    process.exitCode = 1;
  }
}

main();
