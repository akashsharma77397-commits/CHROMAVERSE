# GitHub Pages deployment

No public deployment has been performed. Obtain Akash Vishwakarma’s approval and confirm asset redistribution rights before publishing.

1. Review the [credits and provenance](../CREDITS.md), [submission checklist](FINAL-SUBMISSION-CHECKLIST.md) and release archives.
2. When authorized, push the source repository to main. Keep node_modules, dist and private backups out of Git.
3. In repository Settings → Pages, select GitHub Actions as the source.
4. Configure the github-pages environment with required reviewers and a main-branch restriction where the GitHub plan supports them.
5. The existing workflow verifies pushes to main and pull requests. These events do not deploy.
6. After approval, run “Verify and release to GitHub Pages” manually on main and enable publish. The default is false. Deployment depends on a successful build and the environment gate.
7. Verify the deployment and test the hosted game, audio, controls and save persistence.

Vite uses a relative base. A local static-server check under a repository-style subpath passed. Remote Actions and Pages deployment were not run. Browser storage is scoped to the site origin and may differ from local development.
