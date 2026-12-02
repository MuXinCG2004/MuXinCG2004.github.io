import { compareLessons, type BlogPost } from './learning'

interface SeriesDetails {
  label: string
  kind?: string
  description?: string
}

const seriesDescriptions = new Map<string, SeriesDetails>([
  ['CS229 Machine Learning', {
    label: 'CS229 · 机器学习',
    kind: '课程笔记',
    description: '线性回归、逻辑回归与广义线性模型，从假设和符号开始推导。'
  }],
  ['CS336 Language Modeling from Scratch', {
    label: 'CS336 · 从零构建语言模型',
    kind: '实现与实验',
    description: '从 BPE 分词和 Transformer，到训练系统、数据处理与对齐。'
  }],
  ['Tiny LLM', {
    label: 'Tiny LLM',
    kind: '开发札记',
    description: '用 MLX 实现小型语言模型时的实现选择、问题与修正。'
  }],
  ['Hugging Face LLM Course', {
    label: 'Hugging Face LLM Course',
    kind: '课程笔记',
    description: 'Hugging Face 课程中的 Transformer 架构与语言模型笔记。'
  }]
])

export const seriesDetails = (name: string): SeriesDetails => seriesDescriptions.get(name) ?? { label: name }

export function getSeriesVolumes(posts: BlogPost[]) {
  const volumes = new Map<string, BlogPost[]>()
  for (const post of posts) {
    const name = post.data.series
    if (!name || post.data.draft) continue
    const lessons = volumes.get(name) ?? []
    lessons.push(post)
    volumes.set(name, lessons)
  }
  const ordered = new Set([...seriesDescriptions.keys(), ...volumes.keys()])
  return [...ordered].flatMap((name) => {
    const lessons = volumes.get(name)
    return lessons ? [{ name, ...seriesDetails(name), lessons: lessons.sort(compareLessons) }] : []
  })
}

const displayDate = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long', timeZone: 'UTC' })

export const noteDate = (date: Date) => displayDate.format(date)
export const noteDateValue = (date: Date) => date.toISOString().slice(0, 10)
