<!--
  +page.svelte (home page, "/")
  The home screen: the path's name with the Pro / Book switch, the course line (the whole path,
  one station per lesson), then one wide continue block (or the first lesson, for a first-time
  student) beside a narrow column with Up next and Quick review. Everything comes from saved
  progress and the course content (home/home-data.ts); this page only draws it.
  Enter, pressed while nothing on the page has focus, opens the lesson the main button opens.
-->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
	import { buildPageTitle } from '$lib/app-info/page-title';
	import { progress, saveChosenPath, type CoursePathId } from '$lib/stores/progress';
	import { buildHomeData } from '$lib/home/home-data';
	import { buildChosenPathView, findLastFinishedModuleTitle } from '$lib/home/course-line-modules';
	import { loadPracticeSnapshot } from '$lib/home/load-practice-snapshot';
	import { findDayNumber } from '$lib/progress/quick-review';
	import HomeTitleRow from '$lib/components/home/HomeTitleRow.svelte';
	import CourseLine from '$lib/components/home/CourseLine.svelte';
	import ContinueCard from '$lib/components/home/ContinueCard.svelte';
	import StartCourseCard from '$lib/components/home/StartCourseCard.svelte';
	import UpNextCard from '$lib/components/home/UpNextCard.svelte';
	import QuickReviewCard from '$lib/components/home/QuickReviewCard.svelte';
	import GitMissingBanner from '$lib/components/home/GitMissingBanner.svelte';

	const dayNumber = findDayNumber(new Date());
	const homeData = $derived(buildHomeData($progress, dayNumber));
	const pathView = $derived(buildChosenPathView($progress.chosenPathId));
	const lastFinishedModuleTitle = $derived(
		findLastFinishedModuleTitle(pathView.modules, $progress.finishedLessons)
	);

	/** The lesson the main button opens: the one to continue, or the first one. */
	const mainLessonId = $derived(homeData.continueCard?.id ?? homeData.firstLessonCard?.id ?? null);

	let practiceSnapshot: RepoSnapshot | null = $state(null);

	// Reads the practice repository of the lesson to continue, whenever that lesson changes.
	$effect(() => {
		const lessonId = homeData.continueCard?.id;
		practiceSnapshot = null;
		if (lessonId !== undefined) {
			void loadPracticeSnapshot(lessonId).then((snapshot) => (practiceSnapshot = snapshot));
		}
	});

	/**
	 * Opens the main lesson when Enter is pressed and nothing on the page has focus, so Enter
	 * never steals a key press meant for a focused link, button or switch.
	 * @param keyEvent - the key press
	 */
	function handlePageKey(keyEvent: KeyboardEvent): void {
		const isNothingFocused =
			document.activeElement === null || document.activeElement === document.body;
		if (keyEvent.key !== 'Enter' || !isNothingFocused || mainLessonId === null) {
			return;
		}
		keyEvent.preventDefault();
		void goto(resolve('/lessons/[lessonId]', { lessonId: mainLessonId }));
	}

	/**
	 * Saves the path picked on the Pro / Book switch.
	 * @param pathId - "pro-path" or "book-path"
	 */
	function choosePath(pathId: CoursePathId): void {
		void saveChosenPath(pathId);
	}
</script>

<svelte:head>
	<title>{buildPageTitle('Home')}</title>
</svelte:head>

<svelte:window onkeydown={handlePageKey} />

<div class="flex max-w-295 flex-col gap-6 px-12 pt-8 pb-12">
	<GitMissingBanner />
	<HomeTitleRow
		pathTitle={pathView.title}
		doneCount={homeData.pathProgress.doneCount}
		totalCount={homeData.pathProgress.totalCount}
		{lastFinishedModuleTitle}
		chosenPathId={$progress.chosenPathId}
		onPathChange={choosePath}
	/>

	<CourseLine
		modules={pathView.modules}
		finishedLessonIds={$progress.finishedLessons}
		currentLessonId={homeData.continueCard?.id ?? null}
	/>

	<div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
		{#if homeData.continueCard === null}
			<StartCourseCard card={homeData.firstLessonCard} />
		{:else}
			<ContinueCard
				card={homeData.continueCard}
				furthestLayerId={homeData.furthestLayerId}
				snapshot={practiceSnapshot}
			/>
		{/if}
		<div class="flex min-w-0 flex-col gap-4">
			<UpNextCard cards={homeData.upNextCards} />
			<QuickReviewCard pick={homeData.reviewPick} />
		</div>
	</div>
</div>
