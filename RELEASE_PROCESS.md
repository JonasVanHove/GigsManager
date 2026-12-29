# Release process

This repository releases from `main`. Release scripts bump the app version, update generated version metadata, create a Git commit and tag, and push automatically through npm lifecycle scripts.

## Before releasing

1. Make sure the intended changes are committed or are the only uncommitted changes you want included. The `version` lifecycle runs `git add -A`; unrelated staged, unstaged, or untracked files can otherwise enter the release commit.
2. Confirm you are on the intended branch and that `origin` points to the correct repository.
3. Run the required checks before invoking a release command. The release script itself does not run them:

   ```bash
   npm ci
   npm run lint
   npx tsc --noEmit
   npm test
   npm run build
   ```

Use Node.js 22.x. Configure the environment needed by Prisma before installing dependencies.

## Bump and publish

Choose one command:

```bash
npm run release:patch
npm run release:minor
npm run release:major
```

`npm run release` is an alias for the patch release. These commands call `scripts/bump-version.js`, which runs `npm version <level>`. The npm lifecycle then:

1. Updates `package.json` and `package-lock.json`.
2. Runs `scripts/getVersion.js` to update `src/lib/version.ts` and the service-worker cache version in `public/sw.js`.
3. Stages changes with `git add -A`, creates a `chore: bump version to vX.Y.Z` commit and tag `vX.Y.Z`.
4. Runs `postversion`, which pushes the current branch and tags to `origin`.

The script pushes automatically; do not assume the release is local-only. Check the command output and confirm the branch and tag on GitHub after it finishes.

## Automatic version selection

```bash
npm run release:auto:dry
npm run release:auto
```

The dry run previews the automatic version decision. Review its output and the script behavior before using the publishing command; it operates on Git history and may create/publish a release.

## Recovery

If a command fails after changing the local version, inspect `git status`, `git log`, and `git tag` before retrying. Do not rerun `npm version` blindly: the version may already have been incremented or tagged. If a push failed, verify local and remote refs and then push only the missing intended refs.

## After publishing

- Confirm `main` and the `vX.Y.Z` tag point to the release commit.
- Check the hosting provider's deploy result.
- Verify `GET /api/health` and the primary user flows on the deployed site.
- Draft GitHub release notes from the changes since the preceding tag.

See [`DEPLOYMENT.md`](DEPLOYMENT.md) for the production deployment checklist.
