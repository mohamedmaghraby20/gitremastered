<!--
  PageHead.svelte
  The landing page's title, description, share tags (what link previews show) and structured data
  (what search engines and AI answer engines read). The words and builders live in search-data.ts.
-->
<script lang="ts">
	import type { CourseFacts } from '$lib/course/course-facts';
	import {
		buildStructuredData,
		homeUrl,
		siteDescription,
		siteName,
		siteTitle,
		toJsonLdScriptTag
	} from '$lib/site/search-data';
	import { siteUrl } from '$lib/site/links';

	let { facts }: { facts: CourseFacts } = $props();

	const shareImageUrl = `${siteUrl}/social/social-preview-light.png`;
	const structuredDataTag = $derived(toJsonLdScriptTag(buildStructuredData(facts)));
</script>

<svelte:head>
	<title>{siteTitle}</title>
	<meta name="description" content={siteDescription} />
	<link rel="canonical" href={homeUrl} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:url" content={homeUrl} />
	<meta property="og:title" content={siteTitle} />
	<meta property="og:description" content={siteDescription} />
	<meta property="og:image" content={shareImageUrl} />
	<meta property="og:image:width" content="1280" />
	<meta property="og:image:height" content="640" />
	<meta property="og:image:alt" content="GitRemastered logo" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={siteTitle} />
	<meta name="twitter:description" content={siteDescription} />
	<meta name="twitter:image" content={shareImageUrl} />
	<meta name="twitter:image:alt" content="GitRemastered logo" />
	<!-- Safe: built only from our own text, with "<" escaped (search-data.ts). -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html structuredDataTag}
</svelte:head>
