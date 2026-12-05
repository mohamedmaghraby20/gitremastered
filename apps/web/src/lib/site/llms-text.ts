/**
 * llms-text.ts
 * Builds /llms.txt: a short Markdown summary of the site for AI answer engines and assistants
 * (format: https://llmstxt.org). It reuses the landing page's own words and the course's numbers,
 * so it never says anything the page does not.
 */

import type { CourseFacts } from '$lib/course/course-facts';
import {
	fillFeatureText,
	frequentQuestions,
	insideFeatures,
	lessonMoves,
	moduleSummaries
} from '$lib/site/landing-copy';
import { contributingUrl, proGitUrl, releasesUrl, repositoryUrl } from '$lib/site/links';
import { siteDescription, siteName } from '$lib/site/search-data';

/**
 * Writes the llms.txt text.
 * @param facts - the course's numbers and modules (course-facts.ts)
 * @returns the file's Markdown text
 */
export function buildLlmsText(facts: CourseFacts): string {
	const moveLines = lessonMoves.map((move) => `- ${move.title}: ${move.text}`);
	const featureLines = insideFeatures.map(
		(feature) => `- ${feature.title}: ${fillFeatureText(feature.text, facts)}`
	);
	// Each question as a bold line, its answer under it, then a blank line.
	const questionLines = frequentQuestions.flatMap((item) => [
		`**${item.question}**`,
		item.answer,
		''
	]);
	const moduleLines = facts.modules.map((module) => {
		const summary = moduleSummaries[module.id] ?? '';
		return `- ${module.title} (${module.lessonCount} lessons): ${summary}`;
	});

	const lines = [
		`# ${siteName}`,
		'',
		`> ${siteDescription}`,
		'',
		'## Every lesson',
		'',
		...moveLines,
		'',
		"## What's inside",
		'',
		...featureLines,
		'',
		`## The course: ${facts.lessonCount} lessons on one line, nothing locked`,
		'',
		...moduleLines,
		'',
		'## Questions',
		'',
		...questionLines,
		'## Links',
		'',
		`- [Download](${releasesUrl}): Windows, macOS and Linux`,
		`- [Source code](${repositoryUrl})`,
		`- [Contributing](${contributingUrl})`,
		`- [Pro Git book](${proGitUrl})`,
		''
	];
	return lines.join('\n');
}
