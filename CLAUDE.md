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
- Phase 2 written (content models, admin editor, seed), also untested
- Phase 3 written (dashboard topics, roadmap, cards, quizzes), also untested
- Next: Phase 4 (XP, daily goals, streaks with tests; adds them to the dashboard)
