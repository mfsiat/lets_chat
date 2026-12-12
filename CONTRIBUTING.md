# Contributing: Issues, branches, tests, and pull requests

This guide applies to every bug fix, dependency upgrade, and feature tracked in a GitHub issue. Work on one issue per branch and submit the work through a pull request (PR). Never commit issue work directly to `master`.

## Creating a useful issue

Before opening an issue, search the existing issues to avoid duplicates. Use a clear, specific title and include:

- **Problem or goal:** What is broken or what outcome is needed?
- **Context:** Relevant steps to reproduce, error output, affected package or screen, or reason for the change.
- **Expected result:** What should happen after the issue is resolved?
- **Acceptance criteria:** Observable conditions that will make the issue complete.
- **Dependencies:** Related issues or required ordering, if any.

For bugs, include the environment and the smallest reliable reproduction. For upgrades, name the affected package(s), compatibility requirements, and behavior that must continue working. Split unrelated work into separate issues.

## Working an issue

1. **Choose and understand the issue.** Check its acceptance criteria, comments, related issues, and whether another PR is already addressing it. Ask for clarification in the issue if its expected result is ambiguous.
2. **Start from an updated `master`.** Fetch the repository and create a new branch for this issue. Do not reuse `master` or another issue's branch.

   ```sh
   git switch master
   git pull --ff-only origin master
   git switch -c <type>/issue-<number>-<short-description>
   ```

   Use a short type such as `fix`, `feat`, `deps`, or `docs`; for example, `deps/issue-26-node-lts`.
3. **Reproduce or establish the baseline.** For a bug, reproduce it before changing code when practical. For other work, identify the existing behavior and the files affected. Note relevant pre-existing failures so they are not misattributed to the change.
4. **Make the smallest complete change.** Keep the branch focused on its one issue. Update relevant documentation and configuration along with the code. Do not silently broaden the issue; open or link a follow-up issue for out-of-scope work.
5. **Add or update suitable tests.** Tests should cover the behavior described by the issue and its acceptance criteria. Bug fixes should include a regression test when practical. Dependency or build-tool changes should validate the affected install, build, and runtime paths. Do not weaken or delete tests just to make CI pass.
6. **Run the relevant checks locally.** Run the tests and build checks that CI will run, and report the commands and results in the PR. If a check cannot run locally, explain why; the GitHub CI result is still required before review.
7. **Commit and push only this branch.** Use descriptive commits. Confirm the working tree and branch before pushing.
8. **Open a PR against `master`.** Link the issue with `Closes #<number>`, summarize the change, explain the test coverage, and include the local check results. Call out deployment, migration, or configuration steps reviewers need to know.
9. **Wait for GitHub Actions and manual review.** The PR's associated CI workflow must run and pass. Resolve failures and reviewer feedback by pushing updates to the same issue branch. A person must accept or reject the PR manually in GitHub; agents and contributors must not merge it, enable auto-merge, or bypass required checks.
10. **Finish after the decision.** If accepted and merged by a human, verify the issue is closed (the `Closes #...` link should close it automatically). If rejected, follow the review decision and leave the issue open or update it as directed. Delete the branch only after the PR is merged or the work is abandoned.

## Pull request CI requirements

Every code or dependency PR must be validated by GitHub Actions before human review. The workflow should be stored under `.github/workflows/`, run for pull requests targeting `master`, and include the checks relevant to the changed area. At minimum, it should install dependencies reproducibly and run the affected tests and production build. Changes to both client and server should validate both. A workflow change must itself be reviewed and its trigger and checks verified on a PR.

Do not report a PR as ready while required CI is pending or failing. Fix the underlying problem or clearly document an external blocker and request human guidance; never skip, spoof, or disable a required check to get approval. Documentation-only PRs should still receive the repository's normal PR workflow when one is configured.

## Project-specific notes

- The client is in `client/`; the Socket.IO/Express server is in `server/`.
- Keep Socket.IO client/server protocol versions compatible and update both sides together when required.
- Node.js 26 is the supported runtime. `.nvmrc` and both package manifests declare this version.
- Commit `package-lock.json` in both `client/` and `server/`; do not remove or ignore either lockfile.
- Pull-request CI uses `npm ci` in both packages, runs the client tests and production build, and runs the server tests.

## Dependency updates

Update dependencies from the package directory they belong to. Use npm to update the manifest and its lockfile together, and review both files in the pull request. Remove dependencies that are no longer imported or used by a script.

Before opening a pull request, validate from clean installs with Node.js 26:

```sh
(cd client && npm ci && npm test && npm run build)
(cd server && npm ci && npm test)
```

The required pull-request workflow repeats these checks. Keep each dependency change focused on one issue and record the commands and results in the pull request.

## Ready-to-review checklist

- [ ] This branch addresses one issue and is not `master`.
- [ ] The issue's acceptance criteria are met.
- [ ] Suitable tests or validation were added or updated.
- [ ] Relevant local tests and build checks were run and recorded.
- [ ] Documentation, manifests, and lockfiles are consistent.
- [ ] The PR targets `master` and links the issue.
- [ ] GitHub Actions has completed successfully.
- [ ] Manual GitHub review is still required before merge.
