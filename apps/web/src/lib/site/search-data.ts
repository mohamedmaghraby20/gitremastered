/**
 * search-data.ts
 * What search engines and AI answer engines read about the site: the page title, the description
 * and the structured data (schema.org JSON-LD). The description joins the hero's pill and lede;
 * the questions are the page's own; the facts come from the course content at build time.
 * Google shows no rich result for these node types today, so their value is for AI answer engines
 * and other crawlers that read schema.org.
 * See https://schema.org and https://developers.google.com/search/docs/appearance/structured-data
 */

import type { CourseFacts } from '$lib/course/course-facts';
import { frequentQuestions, moduleSummaries } from '$lib/site/landing-copy';
import { proGitUrl, releasesUrl, repositoryUrl, siteUrl } from '$lib/site/links';

export const siteName = 'GitRemastered';
export const siteTitle = 'GitRemastered · Learn Git and GitHub properly';
export const siteDescription =
	'A free desktop course built on the Pro Git book. Read a short lesson, type real commands in a real terminal, and watch your repository change as you type.';

/** The home page address, with the trailing slash the canonical link uses. */
export const homeUrl = `${siteUrl}/`;

/** One schema.org node: a plain object that becomes JSON. */
type SchemaNode = Record<string, unknown>;

/**
 * Describes the website itself.
 * @returns the WebSite node
 */
function buildWebsiteNode(): SchemaNode {
	return {
		'@type': 'WebSite',
		'@id': `${homeUrl}#website`,
		name: siteName,
		url: homeUrl,
		description: siteDescription,
		inLanguage: 'en'
	};
}

/**
 * Describes the desktop app: free, open source, for three systems.
 * Google's software rich result also wants a rating; we have none, and never invent one.
 * @returns the SoftwareApplication node
 */
function buildAppNode(): SchemaNode {
	return {
		'@type': 'SoftwareApplication',
		'@id': `${homeUrl}#app`,
		name: siteName,
		description: siteDescription,
		url: homeUrl,
		applicationCategory: 'EducationalApplication',
		operatingSystem: 'Windows, macOS, Linux',
		downloadUrl: releasesUrl,
		license: 'https://opensource.org/licenses/MIT',
		isAccessibleForFree: true,
		offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
		sameAs: [repositoryUrl]
	};
}

/**
 * Describes the course: the book it follows and one syllabus section per module.
 * @param facts - the course's numbers and modules (course-facts.ts)
 * @returns the Course node
 */
function buildCourseNode(facts: CourseFacts): SchemaNode {
	return {
		'@type': 'Course',
		'@id': `${homeUrl}#course`,
		name: 'Learn Git and GitHub properly',
		description: siteDescription,
		url: homeUrl,
		inLanguage: 'en',
		isAccessibleForFree: true,
		provider: { '@type': 'Organization', name: siteName, url: homeUrl },
		isBasedOn: {
			'@type': 'Book',
			name: 'Pro Git',
			author: [
				{ '@type': 'Person', name: 'Scott Chacon' },
				{ '@type': 'Person', name: 'Ben Straub' }
			],
			url: proGitUrl
		},
		syllabusSections: facts.modules.map((module) => ({
			'@type': 'Syllabus',
			name: module.title,
			description: moduleSummaries[module.id] ?? module.title
		}))
	};
}

/**
 * Describes the questions section, in its own words, so the data matches what the page shows.
 * @returns the FAQPage node
 */
function buildQuestionsNode(): SchemaNode {
	return {
		'@type': 'FAQPage',
		'@id': `${homeUrl}#questions`,
		mainEntity: frequentQuestions.map((item) => ({
			'@type': 'Question',
			name: item.question,
			acceptedAnswer: { '@type': 'Answer', text: item.answer }
		}))
	};
}

/**
 * Builds the schema.org graph for the landing page: the website, the desktop app, the course
 * and the questions section. Each node has an @id, so other pages can point at it later.
 * @param facts - the course's numbers and modules (course-facts.ts)
 * @returns a JSON-LD object ready to serialize
 */
export function buildStructuredData(facts: CourseFacts): SchemaNode {
	const graph = [buildWebsiteNode(), buildAppNode(), buildCourseNode(facts), buildQuestionsNode()];
	return { '@context': 'https://schema.org', '@graph': graph };
}

/**
 * Turns structured data into the text of a <script type="application/ld+json"> tag.
 * "<" is escaped so no value can ever close the script tag early.
 * @param structuredData - the JSON-LD object
 * @returns the full script tag, safe to insert with {@html}
 */
export function toJsonLdScriptTag(structuredData: SchemaNode): string {
	const json = JSON.stringify(structuredData).replaceAll('<', '\\u003c');
	return `<script type="application/ld+json">${json}</script>`;
}
