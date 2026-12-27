#!/usr/bin/env node
import { main } from '../src/cli.js';
main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { process.stderr.write(`semantic-release-notes: ${e.message}\n`); process.exitCode = 2; });
