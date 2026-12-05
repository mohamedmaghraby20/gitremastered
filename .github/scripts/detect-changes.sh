#!/usr/bin/env bash
# detect-changes.sh: decides which CI jobs a pull request needs, from the files it changed.
#
# Input:  changed file paths on stdin, one per line (from `git diff --name-only`).
# Output: three lines for $GITHUB_OUTPUT:
#   web=true|false         lint, type check, tests and build of the screens and course engine
#   rust=true|false        Rust format, Clippy and tests
#   challenges=true|false  content check and every lesson's challenge with real Git
#
# Rule: a path we don't recognize runs everything. Forgetting a folder here costs CI minutes,
# never a missed bug.

set -euo pipefail

web=false
rust=false
challenges=false
saw_any_file=false

# Marks every job as needed.
run_everything() {
	web=true
	rust=true
	challenges=true
}

while IFS= read -r path; do
	# Skip blank lines, for example a trailing newline.
	if [[ -z "$path" ]]; then
		continue
	fi
	saw_any_file=true

	# Markdown files at the repository root (README.md, CONTRIBUTING.md, ...) need no checks.
	if [[ "$path" != */* && "$path" == *.md ]]; then
		continue
	fi

	case "$path" in
		# Docs and editor or agent settings: nothing in the app reads them.
		docs/* | .claude/* | .agents/* | .vscode/* | LICENSE | .gitignore) ;;

		# The website and its workflow: website.yml checks them; the desktop app never reads them.
		apps/web/* | .github/workflows/website.yml) ;;
		.github/ISSUE_TEMPLATE/* | .github/pull_request_template.md | .github/dependabot.yml) ;;

		# Lessons: the app bundles them (screen tests read them) and their challenges must pass.
		content/*)
			web=true
			challenges=true
			;;

		# Rust core: the challenge runner also uses its Git snapshot reader.
		apps/desktop/src-tauri/*)
			web=true
			rust=true
			challenges=true
			;;

		# Screens only.
		apps/desktop/src/* | apps/desktop/static/*)
			web=true
			;;

		# Course engine, test runners and scripts: shared by the screens and the challenge runner.
		packages/course-engine/* | apps/desktop/tests/* | apps/desktop/scripts/*)
			web=true
			challenges=true
			;;

		# Everything else: dependencies, lockfiles, build settings, workflows, unknown paths.
		*)
			run_everything
			;;
	esac
done

# An empty file list means the diff went wrong somehow: check everything rather than nothing.
if [[ "$saw_any_file" == false ]]; then
	run_everything
fi

echo "web=$web"
echo "rust=$rust"
echo "challenges=$challenges"
