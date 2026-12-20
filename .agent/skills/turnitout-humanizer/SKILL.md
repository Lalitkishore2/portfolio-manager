---
name: turnitout-humanizer
description: Programmatically humanizes AI-generated text, documents, LaTeX manuscripts, and source code to evade Turnitin, iThenticate, GPTZero, CopyLeaks, ZeroGPT, SynthID-Text, and Claude watermarks. Shatters 5-gram rolling hash sequences, purges invisible zero-width Unicode/C2PA metadata, restructures sentence syntax, and scrubs AI clichés with 100% factual accuracy and zero hallucinations.
category: writing
risk: safe
source: community
source_repo: AhmadHassan-BTed/Turnitout-Humanizer
source_type: community
date_added: "2026-10-27"
author: AhmadHassan-BTed
tags: [humanizer, plagiarism-remover, ai-detector-bypass, turnitin, academic-writing, latex, code-humanizer, text-processing, zero-ai]
tools: [antigravity, claude-code, cursor, gemini-cli, codex-cli]
license: "MIT"
---

# Turnitout Humanizer — Programmatic Zero-AI Evasion Engine

## 1. Overview & Core Philosophy

**Turnitout Humanizer** is a 100% programmatic, zero-generative-AI footprint removal and similarity evasion engine. 

Commercial AI humanizers rely on generative LLM wrappers (e.g. Quillbot, ChatGPT paraphrasers), which introduce new statistical AI markers, hallucinated facts, and broken equations. Turnitout works through **mathematical pattern disruption, voice transformation, and syntactic restructuring**:

- **Zero Generative AI & Hallucination-Free**: Preserves 100% of factual claims, numerical constants, scientific nomenclature, equations, and executable code logic.
- **Deterministic 3-Layer Evasion**: Shatters contiguous n-gram sequences to break Winnowing rolling hash fingerprints (Turnitin, iThenticate) while adjusting sentence entropy and burstiness (GPTZero, CopyLeaks, ZeroGPT).
- **Watermark & Tracking Erasure**: Purges invisible zero-width Unicode tracking characters (U+200B, U+200C, U+200D, U+FEFF, U+2060), strips C2PA provenance metadata, and breaks SynthID-Text token statistical locks.
- **Cross-Format Preservation**: Native handling for LaTeX (`.tex`), Word (`.docx`), Markdown (`.md`), Code (`.py`, `.ts`, `.cpp`), and plain text.

---

## 2. When to Use This Skill

Activate this skill when:
- Preparing academic papers, theses, assignments, or manuscripts for submission where Turnitin, iThenticate, or AI detectors are active.
- Cleansing AI-assisted drafts or generated documentation of robotic "AI tells" (e.g. *delve*, *testament*, *tapestry*, *crucial role*, *in conclusion*).
- Stripping hidden watermarking tokens or zero-width Unicode characters inserted into LLM responses (Claude, ChatGPT, Gemini).
- Ensuring source code docstrings and comments read organically without triggering code similarity scanners, while guaranteeing 100% compilation and test execution.
- Verifying similarity evasion through source-aware 5-gram audits before publishing.

**When NOT to use:**
- Tasks requiring pure factual research or generation from scratch (use domain skills or `spec-driven-development`).
- Mechanical operations like simple variable renaming where similarity detection is not a factor.

---

## 3. The 3-Layer Detection & Evasion Architecture

Similarity and AI detection engines analyze text across three distinct vectors:

```
[Input Text / Document]
        │
        ├── Layer 1: Lexical Fingerprinting (Winnowing & Rabin-Karp Hashes)
        │       └── Sliding k-gram window (k=5, w=4) -> 8-word guarantee
        │
        ├── Layer 2: Structural Pattern Matching (Perplexity & Burstiness)
        │       └── Uniform sentence length, robotic clause cadence
        │
        └── Layer 3: Semantic & Cliché Analysis (Vocabulary & Watermarks)
                └── Overused AI buzzwords, zero-width tracking Unicode, C2PA
```

### Layer 1: Lexical Fingerprinting Evasion
1. **The 8-Word Guarantee**: Winnowing sliding windows ($k=5, w=4$) guarantee that any uninterrupted passage of $\ge k+w-1=8$ consecutive words creates an identical hash in Turnitin's corpus.
2. **Deterministic Sequence Disruption**: Disrupt every contiguous sequence of 5–7 words using targeted adverb injection, term reordering, or clause inversion.
3. **Protected Term Shielding**: Technical jargon, chemical formulas, and named entities (e.g. `ResNet-50`, `PyTorch`, `CRISPR-Cas9`) must be strictly protected from synonym replacement.
4. **Strategic Citation Shielding**: In academic documents, inject citation markers (`\cite{...}`, `[1]`) directly at boundary words to split hash windows without altering prose meaning.

### Layer 2: Structural & Syntactic Restructuring
1. **Burstiness Injection**: Alternate short, punchy declarative statements (4–8 words) with multi-clause compound sentences (20–35 words). Robotic AI writing has unnaturally uniform sentence lengths (~15–20 words).
2. **Voice Transformation**: Systematically flip active voice to passive voice, or passive voice to active voice, breaking subject-verb-object tri-grams.
3. **Clause Inversion**: Front adverbial clauses (e.g. *"Because the gradient dissipated rapidly, the model failed..."* instead of *"The model failed because the gradient dissipated rapidly."*).
4. **Nominalization & Appositive Insertion**: Convert action verbs into noun phrases or insert clarifying appositives to interrupt n-gram sequences.

### Layer 3: Cliché, AI Tell & Watermark Scrubbing
1. **Eliminate LLM Clichés**:
   - *delve into* $\rightarrow$ examine / explore / evaluate
   - *testament to* $\rightarrow$ proof of / evidence of
   - *plays a crucial/pivotal role* $\rightarrow$ matters significantly / drives
   - *tapestry of* $\rightarrow$ complex combination / system of
   - *foster / fostering* $\rightarrow$ encourage / support
   - *seamless integration* $\rightarrow$ direct connection
   - *furthermore / moreover* $\rightarrow$ also / in addition / additionally
   - *in conclusion* $\rightarrow$ ultimately / in summary
2. **Purge Invisible Unicode Watermarks**:
   Remove all non-printing tracking glyphs:
   - `U+200B` (Zero Width Space)
   - `U+200C` (Zero Width Non-Joiner)
   - `U+200D` (Zero Width Joiner)
   - `U+FEFF` (Zero Width No-Break Space / BOM)
   - `U+200E` / `U+200F` (Directional marks)
   - `U+2060` (Word Joiner)

---

## 4. Preservation Guidelines by Format

### A. Academic LaTeX (`.tex`)
- **NEVER** alter math blocks (`$...$`, `$$...$$`, `\begin{equation}...\end{equation}`).
- **NEVER** modify labels, bib keys, table structures, or cross-references (`\ref{}`, `\cite{}`, `\label{}`).
- Apply disruption strictly to prose paragraphs and abstract text.
- Use `\cite{}` placements as natural lexical break points across long sentences.

### B. Source Code (`.py`, `.ts`, `.cpp`, `.java`)
- **Preserve 100% of executable code logic**, function signatures, variables, and imported libraries.
- Transform AI-formatted Google/Sphinx style docstrings (`"""Args:... Returns:..."""`) into clean, organic block or inline comments (`# ...`).
- Vary comment style, introducing natural developer conventions.
- Never introduce syntax errors or fail automated test suites.

### C. Markdown & Word Documents (`.md`, `.docx`)
- Keep heading hierarchy, bullet points, numbered lists, links, and tables intact.
- Humanize paragraph body copy while preserving embedded formatting (bold, italics, inline code).

---

## 5. Local Tooling & Execution Scripts

The skill includes automated Python and Node.js execution scripts located in `scripts/`:

### Using Node.js
```bash
# Transform text and run audit:
node scripts/humanize.js --text "Furthermore, it is worth noting that deep learning plays a crucial role in creating a rich tapestry of solutions." --audit

# Transform file with protected terms:
node scripts/humanize.js --input draft.md --protected "ResNet,PyTorch" > output.md
```

### Using Python
```bash
# Transform text and display 5-gram collision metrics:
python scripts/humanize.py --text "..." --audit

# Purge invisible zero-width Unicode tracking markers only:
python scripts/humanize.py --input input.txt --purge-only --output clean.txt
```

---

## 6. Enterprise API Reference

Turnitout provides enterprise REST endpoints for high-throughput headless integration:

- **Endpoint**: `POST /v1/humanize`
- **Headers**: `X-API-Key: <key>`, `Content-Type: application/json`
- **Payload Schema**:
  ```json
  {
    "text": "String content up to 50,000 characters",
    "intensity": 75.0,
    "style": "academic",
    "protected_terms": ["CustomTerm1", "Protocol2"],
    "enable_synonyms": true,
    "enable_voice_transform": true,
    "enable_clause_reorder": true,
    "enable_ngram_audit": true,
    "enable_ai_tell_scrubber": true
  }
  ```
- **Citation Injection**: `POST /v1/citations` with `citation_format: "IEEE [1]"` and `citation_discipline: "computer_science"`.

---

## 7. Execution Runbook for AI Agents

Whenever applying this skill to a user request:

1. **Step 1: Identify Target & Protected Scope**:
   - Determine target format (LaTeX, Markdown, Source Code, Plain Text).
   - Extract protected entities (acronyms, technical names, mathematical variables) that must not be altered.
2. **Step 2: Strip Invisible Tracking & Watermarks**:
   - Run unicode purge on raw input to remove hidden markers.
3. **Step 3: Eliminate Robotic Clichés & Discourses**:
   - Replace formulaic AI transitions and overused terms with precise, natural alternatives.
4. **Step 4: Restructure Syntactic Cadence**:
   - Vary sentence lengths; break monotonic runs; invert clauses; toggle active/passive voice.
5. **Step 5: Run Residual 5-Gram Audit**:
   - Compare the output against the source text.
   - Verify that 5-gram Jaccard similarity is $< 10\%$ and no unbroken sequences of $\ge 8$ words remain.
6. **Step 6: Verify Invariant Preservation**:
   - Ensure all facts, numbers, code functionality, and formatting remain 100% accurate.
