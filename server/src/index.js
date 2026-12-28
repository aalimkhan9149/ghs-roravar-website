const app = require('./app');
const env = require('./config/env');
const { seedDatabase } = require('../db/seed');

seedDatabase({ requireAdminEnv: false });

const PORT = Number(process.env.PORT) || env.port || 3000;
const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`Government High School, Roravar, Aligarh API running on http://localhost:${PORT} (${env.nodeEnv})`);
});
