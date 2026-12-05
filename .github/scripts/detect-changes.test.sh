#!/usr/bin/env bash
# detect-changes.test.sh: checks detect-changes.sh against one example of every kind of change.
# Run it from the repository root: bash .github/scripts/detect-changes.test.sh

set -euo pipefail

script_folder="$(dirname "$0")"
failures=0

# Feeds the given paths to detect-changes.sh and compares its output with the expected flags.
# Inputs: a test name, the expected "web rust challenges" flags, then the changed paths.
expect() {
	local name="$1"
	local expected="$2"
	shift 2
	local output
	output="$(printf '%s\n' "$@" | bash "$script_folder/detect-changes.sh" | tr '\n' ' ')"
	local actual
	actual="$(echo "$output" | sed -E 's/web=([a-z]+) rust=([a-z]+) challenges=([a-z]+) /\1 \2 \3/')"
	if [[ "$actual" == "$expected" ]]; then
		echo "ok    $name"
	else
		echo "FAIL  $name: expected '$expected', got '$actual'"
		failures=$((failures + 1))
	fi
}

expect "docs only" "false false false" docs/upcoming-features.md README.md .github/ISSUE_TEMPLATE/bug.yml
expect "lesson" "true false true" content/lessons/01-what-is-git/lesson.md
expect "screen" "true false false" apps/desktop/src/routes/+page.svelte
expect "rust" "true true true" apps/desktop/src-tauri/src/lib.rs
expect "course engine" "true false true" packages/course-engine/src/content/parse-lesson.ts
expect "test runner" "true false true" apps/desktop/tests/challenges/challenge-runner.ts
expect "lockfile" "true true true" pnpm-lock.yaml
expect "workflow" "true true true" .github/workflows/ci.yml
expect "unknown path" "true true true" some/new/folder/file.txt
expect "nested markdown is not docs" "true true true" apps/desktop/NOTES.md
expect "screen plus docs" "true false false" apps/desktop/src/app.css docs/DESIGN.md
expect "empty list runs everything" "true true true" ""
expect "website only" "false false false" apps/web/src/routes/+page.svelte .github/workflows/website.yml
expect "website plus a screen" "true false false" apps/web/src/app.css apps/desktop/src/app.css

if [[ "$failures" -gt 0 ]]; then
	echo "$failures test(s) failed"
	exit 1
fi
echo "all passed"
