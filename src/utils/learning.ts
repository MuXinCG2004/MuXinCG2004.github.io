import type { CollectionEntry } from 'astro:content'

import { seriesPath } from './slug'

export type BlogPost = CollectionEntry<'blog'>

export const learningCourses = [
  {
    id: 'ml-foundations',
    code: 'CS229',
    title: 'Machine Learning Foundations',
    series: 'CS229 Machine Learning',
    description:
      'Regression, classification, generalized linear models, and the mathematical base for later model work.',
    audience: 'For readers starting machine learning or revisiting its mathematical foundations.',
    prerequisites: 'Basic linear algebra, probability, and calculus.',
    accent: 'sky'
  },
  {
    id: 'language-modeling',
    code: 'CS336',
    title: 'Language Modeling From Scratch',
    series: 'CS336 Language Modeling from Scratch',
    description:
      'Tokenizer, Transformer, systems, scaling laws, data processing, alignment, and reasoning RL.',
    audience: 'For readers who want to build and train a language model from scratch.',
    prerequisites:
      'Python, PyTorch, linear algebra, probability, calculus, and deep learning basics.',
    accent: 'emerald'
  }
] as const

export function compareLessons(a: BlogPost, b: BlogPost) {
  return (
    (a.data.seriesOrder ?? Number.MAX_SAFE_INTEGER) -
      (b.data.seriesOrder ?? Number.MAX_SAFE_INTEGER) ||
    a.data.publishDate.getTime() - b.data.publishDate.getTime() ||
    a.data.title.localeCompare(b.data.title)
  )
}

export function getSeriesLessons(posts: BlogPost[], series: string) {
  return posts.filter((post) => post.data.series === series).sort(compareLessons)
}

export function learningPath(series: string) {
  const course = learningCourses.find((course) => course.series === series)
  return course ? `/roadmap#${course.id}` : seriesPath(series)
}
