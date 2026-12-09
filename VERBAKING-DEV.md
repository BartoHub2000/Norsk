# VerbaKing 3.0 — development checkpoint

This branch is NOT the live release. Production main and Supabase are untouched. The current Norsk dataset is deliberately retained until the new text/audio and word analysis are validated.

- `app.css`, `app.js`, `course-layout.js`, `course-config.js`: separated presentation, core logic and configuration.
- Dynamic pack/group boundaries; legacy 1201-sentence course retains the final 11-sentence pack. Future 1435 and 1730 courses use 144 and 173 packs.
- Norwegian rank assets and thresholds unchanged. English config has the six agreed names and en-US speech recognition.
- Test storage and audio caches are isolated by course and dataset version. Cloud writes and service-worker registration disabled in dev.
- Never commit the user's personal JSON backup or credentials. Verify the protected 350-sentence prefix before migration. New material requires verified audio timing and word breakdowns.
