// Loads the C Lab compiler into Node (it's written for browsers and Web Workers).
const path = require('path');
const dir = path.join(__dirname, '..', '..', 'clab', 'compiler');
for (const file of ['lexer.js', 'parser.js', 'codegen.js', 'runtime.js']) require(path.join(dir, file));
module.exports = globalThis.CLab;
