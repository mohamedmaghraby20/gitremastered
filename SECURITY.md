# Security

## Reporting a security problem

Please **don't open a public issue** for a security problem. Report it privately instead:

1. Go to the repository's **Security** tab.
2. Click **Report a vulnerability**.
3. Describe what you found and the steps to reproduce it.

If that button isn't available, email **mohamedmaghraby.dev@gmail.com**.

You'll get an answer within a week. Once the fix is released, you'll be credited, unless you'd rather not be.

## What counts

The desktop app runs real commands on your computer, so these matter most:

| Area | Example problem |
|---|---|
| Practice terminal | A command runs outside the practice folder |
| File access | The app reads or writes files it shouldn't |
| GitHub sign-in | A GitHub token shows up in the app, its logs or its saved files |

## How the project protects itself

| Protection | What it does |
|---|---|
| Secret scanning and push protection | GitHub blocks a push that contains a password, key or token |
| Dependabot security updates | When a library we use has a known security hole, GitHub opens a pull request with the fixed version right away. Regular library updates are done by hand, as one planned task |
| Read-only CI | Pull request checks can't write to the repository and never see any secret, including for pull requests from forks. No workflow uses `pull_request_target` |
| Pinned actions | Every GitHub Action is pinned to a full commit, so a moved tag can't run new code |
| Protected release environment | The signing key lives only in the `release` environment, which only version tags (`v*`) can use |
| Careful review | Changes to the shell, file access, Tauri permissions, workflows or signing get a line-by-line review from the maintainer |

### The update signing key

Every update is signed with one private key, kept in the `release` environment's secrets. Installed apps only accept updates signed with it.

- **Back it up** outside GitHub, in a password manager, with its password. GitHub can't show a secret again after it's saved.
- **Never replace or rotate it** without a plan: apps that are already installed would reject every update signed with a new key, and every student would have to reinstall by hand.
- **If it leaks,** report it privately (above). The maintainer then decides how to move students to a new key.

## Supported versions

Only the latest release gets security fixes.
