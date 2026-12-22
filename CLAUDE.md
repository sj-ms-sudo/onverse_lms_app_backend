# Commands
pnpm dev | pnpm build | pnpm typecheck

# Decisions
- role and paid are read from the database on every request
- Cards: title + plain text. Every node needs cards, quiz and task (task must pass)
- Quiz feedback marks wrong questions without revealing answers
- Prerequisites stay within a topic; deleting a node removes it from them, XP is kept
- All submissions count to 10/day; stale pending becomes error

# Progress
- Phase 1 written; not installed, run, linted or tested. Lint not yet configured.
- Phase 2 written (content models, admin editor, seed) 
- Phase 3 written (dashboard topics, roadmap, cards, quizzes) 
- Phase 4 written (XP, goals, streaks, unit tests),  XP writes are not transactional
- Phase 5 written (text and screenshot grading)
- Phase 6: lint, typecheck, build, unit tests pass; API flow run against real MongoDB with a mocked Claude API
- Not verified: browser UI, real Claude call, Capacitor
