/**
 * search-data.test.ts
 * Checks the structured data and llms.txt builders: right nodes, real module summaries,
 * and no way for a value to close the JSON-LD script tag early.
 */

import { describe, expect, it } from 'vitest';
import type { CourseFacts } from '$lib/course/course-facts';
import { buildStructuredData, toJsonLdScriptTag } from './search-data';
import { buildLlmsText } from './llms-text';
import { frequentQuestions } from './landing-copy';

const facts: CourseFacts = {
	lessonCount: 3,
	moduleCount: 1,
	challengeCount: 5,
	gitHubChallengeCount: 1,
	quizQuestionCount: 9,
	commandPageCount: 40,
	glossaryTermCount: 60,
	modules: [{ id: 'orientation', title: 'Orientation', lessonCount: 3 }]
};

describe('buildStructuredData', () => {
	it('describes the website, the app, the course and the questions', () => {
		const graph = buildStructuredData(facts)['@graph'] as { '@type': string }[];
		expect(graph.map((node) => node['@type'])).toEqual([
			'WebSite',
			'SoftwareApplication',
			'Course',
			'FAQPage'
		]);
	});

	it('puts every question of the page into the FAQ data, word for word', () => {
		const graph = buildStructuredData(facts)['@graph'] as Record<string, unknown>[];
		const faq = graph[3] as {
			mainEntity: { name: string; acceptedAnswer: { text: string } }[];
		};
		expect(faq.mainEntity).toHaveLength(frequentQuestions.length);
		expect(faq.mainEntity[0].name).toBe(frequentQuestions[0].question);
		expect(faq.mainEntity[0].acceptedAnswer.text).toBe(frequentQuestions[0].answer);
	});

	it('lists each module with its summary from the landing copy', () => {
		const graph = buildStructuredData(facts)['@graph'] as Record<string, unknown>[];
		const course = graph[2] as { syllabusSections: { name: string; description: string }[] };
		expect(course.syllabusSections[0].name).toBe('Orientation');
		expect(course.syllabusSections[0].description).toContain('what Git is');
	});
});

describe('toJsonLdScriptTag', () => {
	it('escapes "<" so a value cannot end the script tag', () => {
		const tag = toJsonLdScriptTag({ name: '</script><script>alert(1)</script>' });
		expect(tag.match(/<\/script>/g)).toHaveLength(1);
		expect(tag).toContain('\\u003c/script>');
	});
});

describe('buildLlmsText', () => {
	it('fills in the counts and lists the modules', () => {
		const text = buildLlmsText(facts);
		expect(text).toContain('40 command pages and 60 glossary terms');
		expect(text).toContain('## The course: 3 lessons on one line');
		expect(text).toContain('- Orientation (3 lessons):');
		expect(text).not.toContain('{commands}');
	});
});
