'use strict';

const fs = require('node:fs');
const path = require('node:path');

// A drill makes the running service meet one of its known bugs. Each drill is
// off unless its control file exists, so the service runs clean by default.
const drills = ['no-user', 'warehouse-down', 'cache-flood'];

function activeDrills(folder = path.join(__dirname, '..', 'control')) {
  return drills.filter((name) => fs.existsSync(path.join(folder, name)));
}

module.exports = { drills, activeDrills };
