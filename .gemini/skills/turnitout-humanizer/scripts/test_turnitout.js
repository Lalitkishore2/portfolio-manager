const assert = require('assert');
const path = require('path');
const { purgeInvisibleUnicode, scrubCliches, auditResidualNgrams, humanize } = require(path.join(__dirname, 'humanize.js'));

console.log('Running Turnitout Humanizer Verification Tests (Node.js)...');

// Test 1: Zero-width Unicode purging
const textWithTracking = "Data" + "\u200B" + "Processing" + "\u2060" + "Engine" + "\uFEFF";
const unicodeResult = purgeInvisibleUnicode(textWithTracking);
assert.strictEqual(unicodeResult.cleaned, "DataProcessingEngine");
assert.strictEqual(unicodeResult.purgedCount, 3);
console.log('✓ Test 1 Passed: Invisible tracking Unicode characters purged cleanly.');

// Test 2: AI cliché replacement with case preservation & discourse markers
const aiSample = "Furthermore, we must delve into the codebase. It stands as a testament to the team.";
const scrubbed = scrubCliches(aiSample);
assert.ok(!scrubbed.includes("delve into"), "delve into should be replaced");
assert.ok(scrubbed.includes("examine"), "should contain examine");
assert.ok(!scrubbed.includes("a testament to"), "a testament to should be replaced");
assert.ok(scrubbed.startsWith("In addition,"), "Furthermore, should be replaced with In addition,");
console.log('✓ Test 2 Passed: AI clichés and robotic discourse markers scrubbed with case preservation.');

// Test 3: Protected terms preservation
const protectedSample = "PyTorch plays a crucial role in our pipeline.";
const protectedScrubbed = scrubCliches(protectedSample, ["crucial role"]);
assert.ok(protectedScrubbed.includes("crucial role"), "Protected term should NOT be replaced");
console.log('✓ Test 3 Passed: Protected terms respected.');

// Test 4: 5-gram collision audit
const source = "The neural network architecture utilizes multiple convolutional layers to extract hierarchical features from images.";
const modified = "The neural network system uses several convolution layers to pull multilevel features out of pictures.";
const audit = auditResidualNgrams(source, modified, 5);
assert.strictEqual(audit.sharedNgramCount, 0, "No 5-grams should collide between disrupted sentences");
assert.strictEqual(audit.jaccardSimilarity, 0.0);
console.log('✓ Test 4 Passed: 5-gram collision and Rabin-Karp winnowing audit works.');

// Test 5: End-to-end humanize pipeline including discourse marker and not-only syntax
const rawInput = "Furthermore, it is worth noting that deep learning plays a crucial role.\u200B";
const fullRun = humanize(rawInput);
assert.strictEqual(fullRun.audit.purgedInvisibleUnicodeCount, 1);
assert.ok(!fullRun.transformed.includes("\u200B"));
assert.ok(!fullRun.transformed.includes("plays a crucial role"));
assert.ok(fullRun.transformed.startsWith("In addition, notably,"));
console.log('✓ Test 5 Passed: Full end-to-end humanize pipeline functional.');

// Test 6: Not only ... but also transformation
const notOnlySample = "Not only precision but also recall matters.";
const notOnlyRun = humanize(notOnlySample);
assert.strictEqual(notOnlyRun.transformed, "Both precision and recall matters.");
console.log('✓ Test 6 Passed: Syntactic correlative conjunction restructuring works.');

console.log('\nAll 6 Turnitout Node.js verification tests passed successfully!');
