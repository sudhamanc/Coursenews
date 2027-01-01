/**
 * Links between introductory features and the advanced ones that build on them.
 *
 * Only the advanced article declares the relationship (`foundations` in its
 * frontmatter); the reverse direction is derived here, so the two can never
 * drift apart.
 */
import type { CollectionEntry } from 'astro:content';
import { COURSE_BY_SLUG, type CourseMeta } from './courses';

type Article = CollectionEntry<'articles'>;

export interface RelatedFeature {
  href: string;
  title: string;
  desk: string;
  /** What the reader gets from following the link. */
  note: string;
}

const hrefOf = (a: Article) => `/sections/${a.data.course}/${a.id.split('/').pop()}`;
const deskOf = (a: Article) => COURSE_BY_SLUG[a.data.course].shortTitle;

/** The introductory features `entry` builds on, in authored order. */
export function foundationsOf(entry: Article, all: Article[]): RelatedFeature[] {
  return entry.data.foundations.map(({ article, note }) => {
    const target = all.find((a) => a.id === article);
    if (!target) throw new Error(`${entry.id}: unknown foundation "${article}"`);
    return { href: hrefOf(target), title: target.data.title, desk: deskOf(target), note };
  });
}

/** The advanced features that name `entry` as a foundation, in reading order. */
export function deeperThan(entry: Article, all: Article[]): RelatedFeature[] {
  return all
    .filter((a) => a.data.foundations.some((f) => f.article === entry.id))
    .sort((a, b) => a.data.order - b.data.order)
    .map((a) => ({ href: hrefOf(a), title: a.data.title, desk: deskOf(a), note: a.data.deck }));
}

/**
 * Sections in the same nav group that `section` builds on, and that build on
 * it. Limited to the group so a passing reference to another desk does not
 * present that desk as a prerequisite.
 */
export function relatedSections(section: CourseMeta, all: Article[]) {
  const buildsOn = new Set<string>();
  const continuesIn = new Set<string>();
  for (const a of all) {
    for (const f of a.data.foundations) {
      const base = f.article.split('/')[0];
      if (base === a.data.course) continue;
      if (a.data.course === section.slug) buildsOn.add(base);
      if (base === section.slug) continuesIn.add(a.data.course);
    }
  }
  const inGroup = (slugs: Set<string>) =>
    [...slugs]
      .map((s) => COURSE_BY_SLUG[s])
      .filter((c) => c && section.group && c.group === section.group);
  return { buildsOn: inGroup(buildsOn), continuesIn: inGroup(continuesIn) };
}
