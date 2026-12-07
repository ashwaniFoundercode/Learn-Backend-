/**
 * Server Entry Point
 * Listens to network requests and handles server lifecycle.
 */

const path = require('path');
const net = require('net');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

const app = require('./app');
const configDB = require('./config/db.config');

// create the Table 
const createUserTable = require('./models/users/userSchema');
const createProductTables = require('./models/products/productSchema');
const createLiveGameTables = require('./models/liveGame/liveGameSchema');
const createCategoryTable = require('./models/category/categoryModel');
const createSubCategoryTable = require('./models/subCategory/subCategoryModel');

const PORT = Number(process.env.PORT) ;

const getAvailablePort = (port) => {
  return new Promise((resolve, reject) => {
    const tester = net.createServer();

    tester.once('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        resolve(getAvailablePort(port + 1));
        return;
      }
      reject(error);
    });

    tester.once('listening', () => {
      tester.close(() => resolve(port));
    });

    tester.listen(port);
  });
};

const listenOnPort = async (port) => {
  const server = app.listen(port, () => {
    console.log(`\n===============================================`);
    console.log(` Server successfully started on: http://localhost:${port}`);
    console.log(` 3 Panels Available:`);
    console.log(`   1. Admin Panel: http://localhost:${port}/api/admin`);
    console.log(`   2. Agent Panel: http://localhost:${port}/api/agent`);
    console.log(`   3. User Panel:  http://localhost:${port}/api/user`);
    console.log(`===============================================\n`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const nextPort = port + 1;
      console.warn(`\n Port ${port} already in use. Retrying on ${nextPort}...\n`);
      listenOnPort(nextPort);
      return;
    }

    console.error('\n Server startup error:', error.message);
    process.exit(1);
  });
};

const startServer = async () => {
  try {
    await configDB();
    await createUserTable();
    await createProductTables();
    await createLiveGameTables();
    await createCategoryTable();
    await createSubCategoryTable();
    const availablePort = await getAvailablePort(PORT);

    await listenOnPort(availablePort);
    
  } catch (error) {
    console.error('\n Backend failed to start:', error.message);
    process.exit(1);
  }
};

startServer();
