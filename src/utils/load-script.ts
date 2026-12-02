const requests = new Map<string, Promise<void>>()

export function loadScript(src: string) {
  const previous = requests.get(src)
  if (previous) return previous

  const request = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      requests.delete(src)
      reject(new Error(`Could not load ${src}`))
    }
    document.head.append(script)
  })
  requests.set(src, request)
  return request
}
