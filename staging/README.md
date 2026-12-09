# Vocabulary staging — not a release

Format: records keyed by 1-based original Excel sentence ID, each with sentence, words: [[surface, lemma, Polish contextual gloss, note], ...], and provenance.

Protected Norwegian 1–350: unchanged. Existing sentence-identical analyses are reused, including 146 mapped rows matched against fingerprints from the complete Excel. New curated analyses: Norwegian 351–550 where needed; English 1–300. Total staged: 926 of 1435 Norwegian, 300 of 1730 English. Exact remaining IDs in coverage.json.

The merge verifies exact sentence identity and rejects malformed rows; missing entries remain explicit. New multiword lexical units are grouped rather than double-counted within the same occurrence. Components can still earn separate lemma credit when independently encountered. Legacy Norwegian segmentation/credits are unchanged. Curated records have been checked for surface coverage and data shape; they still need final linguistic review. Do not activate production courses until all records and audio pass verification.
