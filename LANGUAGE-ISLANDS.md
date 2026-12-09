# VerbaKing: foundation and Language Islands

Existing course JSON files are the complete, verified foundations. The course revision IDs and the original sentence, pack and group indexes are permanent keys for local progress and Supabase. Never reorder or insert sentences into previously published material.

The optional course `sections` array consists of `{id,title,count}` objects. Its first entry must be foundation (1435 Norwegian / 1730 English). Later entries are independent thematic islands, in append order. Each section owns its own final partial pack and groups; e.g. Norwegian pack 144 remains sentences 1431–1435 after an island is appended. The next pack starts at sentence 1436. With only the foundation, the Learn tab retains its original direct group list. Separate materials and the compact group picker are enabled only once an island is actually appended. The daily plan continues to choose the next unstarted packs in global order and preserves the existing learning limits.

Prepare a reviewed island JSON with `id,title,d,w,a` (same row and word schemas as course data; audio `from` is one-based relative to the island). Use unique WAV names under `courses/no/audio/` or `courses/en/audio/`. Run:

```
node tools/append-island.cjs courses/no/data.json island.json combined.draft.json
```

This creates a separate output only. Inspect it, add the matching WAV files, replace the course JSON on the development branch, update tests for the expected new total and bump the SW cache version. Run release validation and browser tests before publishing. Do not change the existing course revision, storage prefix or cloud course key. Do not include private personal learning backups or personal island content in the public repository without permission.

No thematic material is included in this update. Future islands still require content, audio, contextual review, alignment and verification.
