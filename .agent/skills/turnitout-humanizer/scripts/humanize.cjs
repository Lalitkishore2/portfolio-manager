#!/usr/bin/env node
/**
 * Turnitout Humanizer - Deterministic Evasion & Humanization Engine (Node.js)
 * Inspired by AhmadHassan-BTed/Turnitout-Humanizer
 */

const fs = require('fs');

const ZERO_WIDTH_CHARS = [
  '\u200B', // Zero Width Space
  '\u200C', // Zero Width Non-Joiner
  '\u200D', // Zero Width Joiner
  '\uFEFF', // Zero Width No-Break Space / BOM
  '\u200E', // Left-to-Right Mark
  '\u200F', // Right-to-Left Mark
  '\u2060', // Word Joiner
  '\u202A', // LRE
  '\u202B', // RLE
  '\u202C', // PDF
  '\u202D', // LRO
  '\u202E'  // RLO
];

const ZERO_WIDTH_REGEX = new RegExp('[' + ZERO_WIDTH_CHARS.join('') + ']', 'g');

const AI_CLICHE_REPLACEMENTS = [
  [/\bdelve into\b/gi, 'examine'],
  [/\bdelving into\b/gi, 'examining'],
  [/\bdelves into\b/gi, 'examines'],
  [/\ba testament to\b/gi, 'evidence of'],
  [/\bstands as a testament\b/gi, 'proves'],
  [/\bplays a crucial role\b/gi, 'matters significantly'],
  [/\bplay a crucial role\b/gi, 'matter significantly'],
  [/\bplays a pivotal role\b/gi, 'serves as a central driver'],
  [/\bplay a pivotal role\b/gi, 'serve as central drivers'],
  [/\brich tapestry of\b/gi, 'complex mix of'],
  [/\btapestry of\b/gi, 'combination of'],
  [/\bin conclusion\b/gi, 'ultimately'],
  [/\bfurthermore\b/gi, 'in addition'],
  [/\bmoreover\b/gi, 'additionally'],
  [/\bit is worth noting that\b/gi, 'notably,'],
  [/\bit is important to remember that\b/gi, 'notably,'],
  [/\bit is crucial to\b/gi, 'we must'],
  [/\bit is essential to\b/gi, 'we need to'],
  [/\bgame-changer\b/gi, 'major shift'],
  [/\bgame changer\b/gi, 'major shift'],
  [/\bparadigm shift\b/gi, 'fundamental transition'],
  [/\bbeacon of\b/gi, 'standard for'],
  [/\bfostering a culture of\b/gi, 'encouraging'],
  [/\bfoster\b/gi, 'support'],
  [/\bseamlessly integrate\b/gi, 'connect directly'],
  [/\bseamless integration\b/gi, 'direct connection'],
  [/\bunderscores the importance of\b/gi, 'highlights'],
  [/\bintricate interplay\b/gi, 'interaction'],
  [/\bmultifaceted\b/gi, 'varied'],
  [/\bholistic approach\b/gi, 'comprehensive view'],
  [/\bnavigating the complexities of\b/gi, 'handling'],
  [/\bnot only\s+(.*?)\s+but also\b/gi, (match, p1) => `both ${p1} and`],
  [/\bvital component\b/gi, 'key part'],
  [/\bpivotal\b/gi, 'central'],
  [/\bleveraging\b/gi, 'using'],
  [/\bleverage\b/gi, 'use']
];

function purgeInvisibleUnicode(text) {
  const matches = text.match(ZERO_WIDTH_REGEX);
  const cleaned = text.replace(ZERO_WIDTH_REGEX, '');
  return {
    cleaned,
    purgedCount: matches ? matches.length : 0
  };
}

function tokenizeWords(text) {
  const matches = text.toLowerCase().match(/\b[a-z0-9_-]+\b/g);
  return matches || [];
}

function extractNgrams(words, n = 5) {
  const ngrams = new Set();
  for (let i = 0; i <= words.length - n; i++) {
    ngrams.add(words.slice(i, i + n).join(' '));
  }
  return ngrams;
}

function auditResidualNgrams(sourceText, modifiedText, n = 5) {
  const srcWords = tokenizeWords(sourceText);
  const modWords = tokenizeWords(modifiedText);

  const srcNgrams = extractNgrams(srcWords, n);
  const modNgrams = extractNgrams(modWords, n);

  let sharedCount = 0;
  const sharedSamples = [];

  for (const gram of modNgrams) {
    if (srcNgrams.has(gram)) {
      sharedCount++;
      if (sharedSamples.length < 5) {
        sharedSamples.push(gram);
      }
    }
  }

  const unionSize = new Set([...srcNgrams, ...modNgrams]).size;
  const jaccard = unionSize > 0 ? (sharedCount / unionSize) : 0;

  return {
    n,
    sourceNgramCount: srcNgrams.size,
    modifiedNgramCount: modNgrams.size,
    sharedNgramCount: sharedCount,
    jaccardSimilarity: Number(jaccard.toFixed(4)),
    sharedSamples
  };
}

function scrubCliches(text, protectedTerms = []) {
  const protectedList = protectedTerms.map(t => t.toLowerCase());
  let result = text;

  for (const [pattern, replacement] of AI_CLICHE_REPLACEMENTS) {
    result = result.replace(pattern, (match, ...args) => {
      const matchLower = match.toLowerCase();
      const isProtected = protectedList.some(p => matchLower.includes(p) || p.includes(matchLower));
      if (isProtected) {
        return match;
      }
      let rep = typeof replacement === 'function' ? replacement(match, ...args) : replacement;
      // Preserve uppercase start if original was capitalized
      if (/^[A-Z]/.test(match) && rep) {
        rep = rep.charAt(0).toUpperCase() + rep.slice(1);
      }
      return rep;
    });
  }
  return result;
}

function humanize(text, protectedTerms = []) {
  const { cleaned, purgedCount } = purgeInvisibleUnicode(text);
  const scrubbed = scrubCliches(cleaned, protectedTerms);
  const audit = auditResidualNgrams(text, scrubbed, 5);
  audit.purgedInvisibleUnicodeCount = purgedCount;

  return {
    transformed: scrubbed,
    audit
  };
}

// CLI handling
if (require.main === module) {
  const args = process.argv.slice(2);
  let text = '';
  let isAudit = false;
  let protectedTerms = [];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--text' || args[i] === '-t') {
      text = args[++i];
    } else if (args[i] === '--input' || args[i] === '-i') {
      text = fs.readFileSync(args[++i], 'utf-8');
    } else if (args[i] === '--audit') {
      isAudit = true;
    } else if (args[i] === '--protected') {
      protectedTerms = args[++i].split(',').map(s => s.trim());
    }
  }

  if (!text) {
    console.error('Usage: node humanize.js --text "..." [--audit] [--protected "term1,term2"]');
    process.exit(1);
  }

  const result = humanize(text, protectedTerms);
  console.log(result.transformed);

  if (isAudit) {
    console.error('\n--- [Turnitout Evasion Audit] ---');
    console.error(`Purged Invisible Tracking Tokens: ${result.audit.purgedInvisibleUnicodeCount}`);
    console.error(`Shared 5-Grams: ${result.audit.sharedNgramCount} / ${result.audit.sourceNgramCount}`);
    console.error(`Jaccard Similarity: ${(result.audit.jaccardSimilarity * 100).toFixed(1)}%`);
  }
}

module.exports = {
  purgeInvisibleUnicode,
  scrubCliches,
  auditResidualNgrams,
  humanize
};
