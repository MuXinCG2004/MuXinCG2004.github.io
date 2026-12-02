// @ts-check

/** @typedef {{left: string, right: string, count: number}} Pair */

/** @param {string[]} tokens */
export function countPairs(tokens) {
  /** @type {Map<string, Pair>} */
  const counts = new Map()

  for (let index = 0; index + 1 < tokens.length; index += 1) {
    const left = tokens[index]
    const right = tokens[index + 1]
    const key = JSON.stringify([left, right])
    const pair = counts.get(key)
    if (pair) pair.count += 1
    else counts.set(key, { left, right, count: 1 })
  }

  // Stable sort retains the first occurrence when frequencies are tied.
  return [...counts.values()].sort((first, second) => second.count - first.count)
}

/** @param {string[]} tokens @param {Pair} pair */
export function mergePair(tokens, pair) {
  const merged = []
  let replacements = 0

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index]
    if (token === pair.left && tokens[index + 1] === pair.right) {
      merged.push(pair.left + pair.right)
      replacements += 1
      index += 1
    } else {
      merged.push(token)
    }
  }

  return { tokens: merged, replacements }
}

/** @param {string} token */
const labelToken = (token) => token.replaceAll(' ', '␠')

/** @param {Pair} pair */
const labelPair = ({ left, right }) => `「${labelToken(left)}」+「${labelToken(right)}」`

/** @param {string} label */
function listItem(label) {
  const item = document.createElement('li')
  item.textContent = label
  return item
}

class BPEMergeDemo extends HTMLElement {
  #initialized = false

  connectedCallback() {
    if (this.#initialized) return

    const input = this.querySelector('[data-bpe-input]')
    const next = this.querySelector('[data-bpe-next]')
    const reset = this.querySelector('[data-bpe-reset]')
    const sequence = this.querySelector('[data-bpe-tokens]')
    const result = this.querySelector('[data-bpe-result]')
    const preview = this.querySelector('[data-bpe-preview]')
    const details = this.querySelector('[data-bpe-pairs]')
    const counts = this.querySelector('[data-bpe-counts]')
    if (
      !(input instanceof HTMLInputElement) ||
      !(next instanceof HTMLButtonElement) ||
      !(reset instanceof HTMLButtonElement) ||
      !(details instanceof HTMLDetailsElement) ||
      !sequence ||
      !result ||
      !preview ||
      !counts
    )
      return

    this.#initialized = true
    input.disabled = false
    let tokens = Array.from(input.value)
    let step = 0

    const render = () => {
      const pairs = countPairs(tokens)
      const first = pairs[0]

      sequence.replaceChildren(...tokens.map((token) => listItem(labelToken(token))))
      counts.replaceChildren(
        ...pairs.map((pair) => listItem(`${labelPair(pair)} · ${pair.count} 次`))
      )
      details.hidden = !first
      next.disabled = !first
      reset.disabled = step === 0

      if (first) {
        preview.textContent = `下一步合并 ${labelPair(first)}，相邻出现 ${first.count} 次。`
      } else {
        preview.textContent =
          step === 0 ? '输入至少两个字符即可开始。' : '没有可合并的相邻 token 对。'
      }
    }

    const restart = () => {
      tokens = Array.from(input.value)
      step = 0
      result.textContent = ''
      render()
    }

    input.addEventListener('input', restart)
    reset.addEventListener('click', restart)
    next.addEventListener('click', () => {
      const first = countPairs(tokens)[0]
      if (!first) return

      const merged = mergePair(tokens, first)
      tokens = merged.tokens
      step += 1
      result.textContent = `第 ${step} 步将 ${labelPair(first)} 合并为「${labelToken(first.left + first.right)}」，从左到右合并 ${merged.replacements} 处不重叠的 token 对。`
      render()
    })

    render()
  }
}

customElements.define('bpe-merge-demo', BPEMergeDemo)
