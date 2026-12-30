
const { io } = require('socket.io-client');

const token = process.env.TOKEN;

if (!token) {
  console.error('ERROR: TOKEN environment variable is missing.');
  process.exit(1);
}

const socket = io('http://localhost:3000', {
  auth: { token },
  transports: ['websocket'],
  reconnection: false,
});

socket.on('connect', () => {
  console.log('SUCCESS: WebSocket connected!');
  console.log('Socket ID:', socket.id);
  console.log('Waiting for telemetry and alert events...');
});

socket.on('telemetry.created', (data) => {
  console.log('\nTELEMETRY EVENT RECEIVED:');
  console.log(data);
});

socket.on('alert.created', (data) => {
  console.log('\nALERT CREATED EVENT RECEIVED:');
  console.log(data);
});

socket.on('alert.updated', (data) => {
  console.log('\nALERT UPDATED EVENT RECEIVED:');
  console.log(data);
});

socket.on('connect_error', (error) => {
  console.error('CONNECTION ERROR:', error.message);
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});
