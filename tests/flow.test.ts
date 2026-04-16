import { StateFlow } from '../src/index.js';
import * as assert from 'assert';

console.log('Running tests...');

// getAbbreviations
const shortnames = StateFlow.getAbbreviations();
assert.ok(Array.isArray(shortnames));
assert.ok(shortnames.includes('AL'));
assert.ok(shortnames.includes('NY'));
assert.ok(shortnames.includes('WY'));
assert.strictEqual(shortnames.length, 48);
console.log('✓ getAbbreviations');

// getAbbreviationsRegex
const abbrevRegex = StateFlow.getAbbreviationsRegex();
assert.strictEqual(typeof abbrevRegex, 'string');
assert.ok(abbrevRegex.includes('AL|AZ|AR'));
console.log('✓ getAbbreviationsRegex');

// getNames
const names = StateFlow.getNames();
assert.ok(Array.isArray(names));
assert.ok(names.includes('Alabama'));
assert.ok(names.includes('New York'));
assert.strictEqual(names.length, 48);
console.log('✓ getNames');

// getNamesRegex
const namesRegex = StateFlow.getNamesRegex();
assert.strictEqual(typeof namesRegex, 'string');
assert.ok(namesRegex.includes('|New York|') || namesRegex.startsWith('New York|') || namesRegex.endsWith('|New York'));
assert.ok(namesRegex.includes('Alabama|'));
console.log('✓ getNamesRegex');

// getAbbreviationByNameMap
const abbrevByNameMap = StateFlow.getAbbreviationByNameMap();
assert.strictEqual(abbrevByNameMap[ 'new_york' ], 'NY');
assert.strictEqual(abbrevByNameMap[ 'alabama' ], 'AL');
assert.strictEqual(abbrevByNameMap[ 'west_virginia' ], 'WV');
console.log('✓ getAbbreviationByNameMap');

// getNameByAbbreviationMap
const nameByAbbrevMap = StateFlow.getNameByAbbreviationMap();
assert.strictEqual(nameByAbbrevMap[ 'ny' ], 'New York');
assert.strictEqual(nameByAbbrevMap[ 'al' ], 'Alabama');
assert.strictEqual(nameByAbbrevMap[ 'wv' ], 'West Virginia');
console.log('✓ getNameByAbbreviationMap');

// getAbbreviation
assert.strictEqual(StateFlow.getAbbreviation('New York'), 'NY');
assert.strictEqual(StateFlow.getAbbreviation('new york'), 'NY');
assert.strictEqual(StateFlow.getAbbreviation('  New   York  '), 'NY');
assert.strictEqual(StateFlow.getAbbreviation('NY'), null);
assert.strictEqual(StateFlow.getAbbreviation('Non Existent'), null);
assert.strictEqual(StateFlow.getAbbreviation('New York', true), 'ny');
console.log('✓ getAbbreviation');

// getName
assert.strictEqual(StateFlow.getName('NY'), 'New York');
assert.strictEqual(StateFlow.getName('ny'), 'New York');
assert.strictEqual(StateFlow.getName('AL'), 'Alabama');
assert.strictEqual(StateFlow.getName('Unknown'), null);
assert.strictEqual(StateFlow.getName('NY', true), 'new york');
console.log('✓ getName');

// getCityRegex
const cityRegex = StateFlow.getCityRegex();
const cityRegexObj = new RegExp('^' + cityRegex + '$');
assert.ok(cityRegexObj.test('New York, NY'));
assert.ok(cityRegexObj.test('New York, New York'));
assert.ok(cityRegexObj.test('Los Angeles, CA'));
assert.ok(cityRegexObj.test('Los Angeles,CA'));
assert.ok( ! cityRegexObj.test('Invalid City, XX'));
console.log('✓ getCityRegex');

// getCityRegex with default city
const cityRegexDefault = StateFlow.getCityRegex(30, 'Anywhere');
const cityRegexDefaultObj = new RegExp('^' + cityRegexDefault + '$');
assert.ok(cityRegexDefaultObj.test('Anywhere'));
assert.ok(cityRegexDefaultObj.test('New York, NY'));
console.log('✓ getCityRegex with default');

// getOriginRegex
const originRegex = StateFlow.getOriginRegex();
const originRegexObj = new RegExp('^' + originRegex + '$');
assert.ok(originRegexObj.test('New York, NY'));
assert.ok(originRegexObj.test('New York,New York'));
assert.ok(originRegexObj.test('NY'));
assert.ok(originRegexObj.test('California'));
assert.ok( ! originRegexObj.test('XX'));
console.log('✓ getOriginRegex');

// search
const searchResult = StateFlow.search('n');
assert.strictEqual(searchResult[ 'ny' ], 'New York');
assert.strictEqual(searchResult[ 'nc' ], 'North Carolina');
assert.strictEqual(searchResult[ 'tn' ], 'Tennessee');
assert.ok( ! searchResult[ 'al' ]);

assert.deepStrictEqual(StateFlow.search('  NY  '), { 'ny' : 'New York' });
assert.deepStrictEqual(StateFlow.search('   '), {});
console.log('✓ search');

// getRandom
const random = StateFlow.getRandom();
assert.ok(random.abbreviation);
assert.ok(random.name);
assert.strictEqual(nameByAbbrevMap[ random.abbreviation.toLowerCase() ], random.name);
console.log('✓ getRandom');

console.log('All tests passed!');
