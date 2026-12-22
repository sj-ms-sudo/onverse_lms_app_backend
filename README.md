# AdLearn (demo)

Needs Node 22+, pnpm and MongoDB.

    pnpm install
    cp apps/api/.env.example apps/api/.env        # set JWT_SECRET
    cp apps/web/.env.example apps/web/.env.local
    cp apps/admin/.env.example apps/admin/.env.local
    pnpm dev                                      # api 4000, web 3000, admin 3001

Give a student access, or make an admin, in mongosh:

    use adlearn
    db.users.updateOne({ email: 'you@example.com' }, { $set: { paid: true } })
    db.users.updateOne({ email: 'admin@example.com' }, { $set: { role: 'admin' } })

Seed demo data (prints the logins):

    pnpm --filter api seed

Until task grading exists, no node becomes done. To unlock the next one, open a node, finish its cards, then run in mongosh:

    db.progress.updateMany({}, { $set: { status: 'done' } })

Unit tests: `pnpm --filter api test`
