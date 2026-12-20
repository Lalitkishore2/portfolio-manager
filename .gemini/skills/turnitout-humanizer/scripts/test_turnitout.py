#!/usr/bin/env python3
"""
Turnitout Humanizer Verification Tests (Python 3.14+)
"""

import sys
import os

# Configure stdout for utf-8 on Windows
if sys.platform == "win32" and hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

# Ensure local script directory is in path
script_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, script_dir)

from humanize import purge_invisible_unicode, scrub_cliches, audit_residual_ngrams, humanize

print("Running Turnitout Humanizer Verification Tests (Python)...")

# Test 1: Zero-width Unicode purging
text_with_tracking = "Data\u200BProcessing\u2060Engine\uFEFF"
cleaned, count = purge_invisible_unicode(text_with_tracking)
assert cleaned == "DataProcessingEngine", f"Expected DataProcessingEngine, got {cleaned}"
assert count == 3, f"Expected 3, got {count}"
print("[PASS] Test 1: Invisible tracking Unicode characters purged cleanly.")

# Test 2: AI cliché replacement with case preservation & discourse markers
ai_sample = "Furthermore, we must delve into the codebase. It stands as a testament to the team."
scrubbed = scrub_cliches(ai_sample)
assert "delve into" not in scrubbed, "delve into should be replaced"
assert "examine" in scrubbed, "should contain examine"
assert "a testament to" not in scrubbed, "a testament to should be replaced"
assert scrubbed.startswith("In addition,"), f"Expected 'In addition,' at start, got {scrubbed[:20]}"
print("[PASS] Test 2: AI clichés and robotic discourse markers scrubbed with case preservation.")

# Test 3: Protected terms preservation
protected_sample = "PyTorch plays a crucial role in our pipeline."
protected_scrubbed = scrub_cliches(protected_sample, protected_terms=["crucial role"])
assert "crucial role" in protected_scrubbed, "Protected term should NOT be replaced"
print("[PASS] Test 3: Protected terms respected.")

# Test 4: 5-gram collision audit
source = "The neural network architecture utilizes multiple convolutional layers to extract hierarchical features from images."
modified = "The neural network system uses several convolution layers to pull multilevel features out of pictures."
audit = audit_residual_ngrams(source, modified, n=5)
assert audit["shared_ngram_count"] == 0, "No 5-grams should collide between disrupted sentences"
assert audit["jaccard_similarity"] == 0.0
print("[PASS] Test 4: 5-gram collision and Rabin-Karp winnowing audit works.")

# Test 5: End-to-end humanize pipeline
raw_input = "Furthermore, it is worth noting that deep learning plays a crucial role.\u200B"
transformed, audit_info = humanize(raw_input)
assert audit_info["purged_invisible_unicode_count"] == 1
assert "\u200B" not in transformed
assert "plays a crucial role" not in transformed
assert transformed.startswith("In addition, notably,"), f"Expected 'In addition, notably,' at start, got {transformed[:30]}"
print("[PASS] Test 5: Full end-to-end humanize pipeline functional.")

# Test 6: Not only ... but also transformation
not_only_sample = "Not only precision but also recall matters."
not_only_transformed, _ = humanize(not_only_sample)
assert not_only_transformed.startswith("Both precision and recall"), f"Expected 'Both precision and recall', got {not_only_transformed}"
print("[PASS] Test 6: Syntactic correlative conjunction restructuring works.")

print("\nAll 6 Turnitout Python verification tests passed successfully!")
