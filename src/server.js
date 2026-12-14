'use strict';

const path = require('path');
const Store = require('./store');
const { createApp } = require('./app');

const port = Number(process.env.PORT) || 3000;
const dataFile = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'links.json');
const store = new Store(dataFile);

createApp(store).listen(port, () => {
  console.log('SwiftLink API listening on http://localhost:' + port);
});
