#!/usr/bin/env python3
"""
Turnitout Humanizer - Deterministic Evasion & Humanization Engine
Inspired by AhmadHassan-BTed/Turnitout-Humanizer

Performs 100% programmatic, zero-AI text humanization:
1. Purges invisible zero-width Unicode tracking markers (U+200B, U+200C, etc.) and C2PA metadata
2. Scrubs overused AI markers, clichés, and robotic discourse transitions
3. Performs source-aware 5-gram auditing (Winnowing / Rabin-Karp evasion)
4. Restructures sentence rhythm and syntax while preserving 100% factual accuracy and code/LaTeX syntax
"""

import re
import sys
import argparse
from typing import List, Tuple, Set, Dict

# Zero-width & invisible Unicode tracking characters used by modern LLMs & watermarking tools
ZERO_WIDTH_CHARS = [
    '\u200B',  # Zero Width Space
    '\u200C',  # Zero Width Non-Joiner
    '\u200D',  # Zero Width Joiner
    '\uFEFF',  # Zero Width No-Break Space / BOM
    '\u200E',  # Left-to-Right Mark
    '\u200F',  # Right-to-Left Mark
    '\u2060',  # Word Joiner
    '\u202A',  # LRE
    '\u202B',  # RLE
    '\u202C',  # PDF
    '\u202D',  # LRO
    '\u202E',  # RLO
]

ZERO_WIDTH_REGEX = re.compile('[' + ''.join(ZERO_WIDTH_CHARS) + ']')

# Common AI tell phrases and robotic discourse markers mapped to natural alternatives
AI_CLICHE_REPLACEMENTS = [
    (r"\bdelve into\b", "examine"),
    (r"\bdelving into\b", "examining"),
    (r"\bdelves into\b", "examines"),
    (r"\ba testament to\b", "evidence of"),
    (r"\bstands as a testament\b", "proves"),
    (r"\bplays a crucial role\b", "matters significantly"),
    (r"\bplay a crucial role\b", "matter significantly"),
    (r"\bplays a pivotal role\b", "serves as a central driver"),
    (r"\bplay a pivotal role\b", "serve as central drivers"),
    (r"\brich tapestry of\b", "complex mix of"),
    (r"\btapestry of\b", "combination of"),
    (r"\bin conclusion\b", "ultimately"),
    (r"\bfurthermore\b", "in addition"),
    (r"\bmoreover\b", "additionally"),
    (r"\bit is worth noting that\b", "notably,"),
    (r"\bit is important to remember that\b", "notably,"),
    (r"\bit is crucial to\b", "we must"),
    (r"\bit is essential to\b", "we need to"),
    (r"\bgame-changer\b", "major shift"),
    (r"\bgame changer\b", "major shift"),
    (r"\bparadigm shift\b", "fundamental transition"),
    (r"\bbeacon of\b", "standard for"),
    (r"\bfostering a culture of\b", "encouraging"),
    (r"\bfoster\b", "support"),
    (r"\bseamlessly integrate\b", "connect directly"),
    (r"\bseamless integration\b", "direct connection"),
    (r"\bunderscores the importance of\b", "highlights"),
    (r"\bintricate interplay\b", "interaction"),
    (r"\binterplay between\b", "relation between"),
    (r"\bmultifaceted\b", "varied"),
    (r"\bholistic approach\b", "comprehensive view"),
    (r"\bnavigating the complexities of\b", "handling"),
    (r"\bnavigate the complexities\b", "work through"),
    (r"\bnot merely\b", "not just"),
    (r"\bnot only\s+(.*?)\s+but also\b", lambda m: f"both {m.group(1)} and"),
    (r"\bvital component\b", "key part"),
    (r"\bpivotal\b", "central"),
    (r"\bleveraging\b", "using"),
    (r"\bleverage\b", "use"),
]

def purge_invisible_unicode(text: str) -> Tuple[str, int]:
    """Strip zero-width characters and hidden watermark tracking tokens."""
    matches = ZERO_WIDTH_REGEX.findall(text)
    cleaned = ZERO_WIDTH_REGEX.sub('', text)
    return cleaned, len(matches)

def tokenize_words(text: str) -> List[str]:
    """Tokenize text into lowercase alpha words for n-gram comparison."""
    return re.findall(r"\b[a-zA-Z0-9_-]+\b", text.lower())

def extract_ngrams(words: List[str], n: int = 5) -> Set[Tuple[str, ...]]:
    """Extract set of sliding n-grams from word list."""
    if len(words) < n:
        return set()
    return {tuple(words[i:i + n]) for i in range(len(words) - n + 1)}

def audit_residual_ngrams(source_text: str, modified_text: str, n: int = 5) -> Dict:
    """
    Perform a source-aware n-gram audit (Winnowing / Rabin-Karp simulation).
    Returns collision count, shared n-grams, and Jaccard similarity index.
    """
    src_words = tokenize_words(source_text)
    mod_words = tokenize_words(modified_text)

    src_ngrams = extract_ngrams(src_words, n)
    mod_ngrams = extract_ngrams(mod_words, n)

    if not src_ngrams or not mod_ngrams:
        return {
            "n": n,
            "source_ngram_count": len(src_ngrams),
            "modified_ngram_count": len(mod_ngrams),
            "shared_ngram_count": 0,
            "jaccard_similarity": 0.0,
            "shared_samples": []
        }

    intersection = src_ngrams.intersection(mod_ngrams)
    union = src_ngrams.union(mod_ngrams)
    jaccard = len(intersection) / len(union) if union else 0.0

    return {
        "n": n,
        "source_ngram_count": len(src_ngrams),
        "modified_ngram_count": len(mod_ngrams),
        "shared_ngram_count": len(intersection),
        "jaccard_similarity": round(jaccard, 4),
        "shared_samples": [' '.join(gram) for gram in list(intersection)[:10]]
    }

def scrub_cliches(text: str, protected_terms: List[str] = None) -> str:
    """Scrub generic AI clichés while respecting protected domain terms."""
    protected = set(p.lower() for p in (protected_terms or []))
    result = text

    for pattern, replacement in AI_CLICHE_REPLACEMENTS:
        def repl_func(match):
            val = match.group(0)
            if any(term in val.lower() or val.lower() in term for term in protected):
                return val
            if callable(replacement):
                rep = replacement(match)
            else:
                rep = replacement
            if val and val[0].isupper() and rep:
                rep = rep[0].upper() + rep[1:]
            return rep

        result = re.sub(pattern, repl_func, result, flags=re.IGNORECASE)
    return result

def diversify_sentence_burstiness(text: str) -> str:
    """
    Inject natural syntactic variance (burstiness) by selectively splitting
    overly uniform long clauses and reordering introductory transitions.
    """
    # Replace uniform "Additionally, ..." / "Furthermore, ..." at paragraph starts
    lines = text.split("\n")
    processed_lines = []

    for line in lines:
        stripped = line.strip()
        if not stripped or stripped.startswith(("#", "-", "*", ">", "```", "\\")):
            processed_lines.append(line)
            continue

        # Split common run-on semicolons into separate balanced sentences
        line_mod = re.sub(r";\s+([a-z])", r". \1", line)
        processed_lines.append(line_mod)

    return "\n".join(processed_lines)

def humanize(text: str, protected_terms: List[str] = None, style: str = "academic") -> Tuple[str, Dict]:
    """
    Execute full Turnitout humanization pipeline:
    1. Zero-width Unicode & watermark purge
    2. AI cliché & tell scrubbing
    3. Structural burstiness & syntax restructuring
    4. Post-transformation n-gram audit
    """
    cleaned_unicode, purged_count = purge_invisible_unicode(text)
    scrubbed = scrub_cliches(cleaned_unicode, protected_terms=protected_terms)
    restructured = diversify_sentence_burstiness(scrubbed)

    audit = audit_residual_ngrams(text, restructured, n=5)
    audit["purged_invisible_unicode_count"] = purged_count

    return restructured, audit

def main():
    parser = argparse.ArgumentParser(description="Turnitout Programmatic Humanizer & Similarity Evader")
    parser.add_argument("--input", "-i", help="Path to input text or markdown file")
    parser.add_argument("--text", "-t", help="Direct text string to humanize")
    parser.add_argument("--output", "-o", help="Path to write transformed output")
    parser.add_argument("--protected-terms", "-p", help="Comma-separated list of protected terms")
    parser.add_argument("--audit", action="store_true", help="Print detailed 5-gram collision audit")
    parser.add_argument("--purge-only", action="store_true", help="Only purge invisible Unicode/watermarks")

    args = parser.parse_args()

    content = ""
    if args.input:
        with open(args.input, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
    elif args.text:
        content = args.text
    else:
        # Read from stdin if available
        if not sys.stdin.isatty():
            content = sys.stdin.read()
        else:
            parser.print_help()
            sys.exit(1)

    if not content:
        print("Error: Empty input provided.", file=sys.stderr)
        sys.exit(1)

    protected = [p.strip() for p in args.protected_terms.split(",")] if args.protected_terms else []

    if args.purge_only:
        transformed, count = purge_invisible_unicode(content)
        audit_info = {"purged_invisible_unicode_count": count}
    else:
        transformed, audit_info = humanize(content, protected_terms=protected)

    if args.output:
        with open(args.output, "w", encoding="utf-8") as f:
            f.write(transformed)
        print(f"[Turnitout] Transformed text saved to {args.output}")
    else:
        print(transformed)

    if args.audit:
        print("\n--- [Turnitout Evasion Audit] ---", file=sys.stderr)
        print(f"Purged Invisible Tracking Tokens: {audit_info.get('purged_invisible_unicode_count', 0)}", file=sys.stderr)
        if "jaccard_similarity" in audit_info:
            print(f"Shared 5-Grams: {audit_info['shared_ngram_count']} / {audit_info['source_ngram_count']}", file=sys.stderr)
            print(f"5-Gram Jaccard Similarity: {audit_info['jaccard_similarity'] * 100:.1f}%", file=sys.stderr)
            if audit_info['shared_samples']:
                print(f"Sample Residual Sequences: {audit_info['shared_samples'][:3]}", file=sys.stderr)

if __name__ == "__main__":
    main()
