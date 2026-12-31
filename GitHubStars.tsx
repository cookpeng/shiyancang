import {useEffect, useRef, useState} from 'react'

const repo = 'cookpeng/shiyancang'
const storageKey = 'stars:' + repo
const interval = 120_000
type Snapshot = {count: number, time: number}

function readStars(): Snapshot | null {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (Number.isSafeInteger(value?.count) && value.count >= 0 &&
        Number.isSafeInteger(value.time) && value.time > 0 && value.time <= Date.now()) return value
  } catch { /* Local file storage may be disabled. */ }
  return null
}

export function GitHubStars() {
  const [stars, setStars] = useState(readStars)
  const [status, setStatus] = useState<'loading' | 'fresh' | 'offline'>('loading')
  const visiting = useRef(false)

  useEffect(() => {
    let request: AbortController | undefined
    let timer: number
    let due = 0, retryAt = 0
    let disposed = false

    async function refresh() {
      if (disposed || request) return
      window.clearTimeout(timer)
      if (document.hidden) return
      if (!navigator.onLine) {
        setStatus('offline')
        due = 0
        return
      }
      const wait = Math.max(retryAt, visiting.current ? 0 : due) - Date.now()
      if (wait > 0) {
        timer = window.setTimeout(refresh, wait)
        return
      }
      visiting.current = false
      const controller = new AbortController()
      request = controller
      const timeout = window.setTimeout(() => controller.abort(), 8000)
      try {
        const response = await fetch('https://api.github.com/repos/' + repo, {
          signal: controller.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'
        })
        if (response.status === 403 || response.status === 429) {
          const delay = Number(response.headers.get('retry-after')) * 1000
          const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000
          retryAt = Math.max(Date.now() + (delay || interval), reset || 0)
        }
        if (!response.ok) throw new Error('GitHub unavailable')
        const {stargazers_count: count} = await response.json()
        if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid star count')
        if (disposed) return
        const value = {count, time: Date.now()}
        setStars(value)
        setStatus('fresh')
        try { localStorage.setItem(storageKey, JSON.stringify(value)) } catch { /* Cache is optional. */ }
      } catch {
        if (!disposed) setStatus('offline')
      } finally {
        window.clearTimeout(timeout)
        request = undefined
        due = Date.now() + interval
        if (!disposed && !document.hidden) refresh()
      }
    }
    function reconnect() { due = 0; refresh() }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    window.addEventListener('online', reconnect)
    window.addEventListener('offline', refresh)
    return () => {
      disposed = true
      window.clearTimeout(timer)
      request?.abort()
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', reconnect)
      window.removeEventListener('offline', refresh)
    }
  }, [])

  const number = stars?.count.toLocaleString('en-US')
  const short = stars && stars.count >= 10000
    ? stars.count.toLocaleString('en-US', {notation: 'compact', maximumFractionDigits: 1})
    : null
  const cacheHint = stars && status !== 'fresh' ? '（缓存于 ' + new Date(stars.time).toLocaleString('zh-CN') + '）' : ''
  const info = stars ? number + ' 颗 Star' + cacheHint : status === 'loading' ? '正在获取 Star 数量' : '暂时无法获取 Star 数量'
  const label = '在新标签页打开实验仓的 GitHub 仓库 · ' + info
  return <a className="github" href={'https://github.com/' + repo} target="_blank" rel="noopener noreferrer"
    title={label} aria-label={label} onClick={() => { visiting.current = true }}>
    {/* Primer Octicons mark-github-16, see OCTICONS-LICENSE */}
    <svg width="19" height="19" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>
    <span className="github-name">GitHub</span>
    <span className="github-stars" data-status={status}>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <defs><linearGradient id="star-gold" x2=".35" y2="1"><stop stopColor="#ffefb0"/><stop offset="1" stopColor="#ffb64a"/></linearGradient></defs>
        <path fill="url(#star-gold)" stroke="#ffe099" strokeLinejoin="round" strokeWidth="1.5"
          d="M12 2.3 15.03 8.52 21.88 9.5 16.92 14.3 18.1 21.1 12 17.87 5.9 21.1 7.08 14.3 2.12 9.5 8.97 8.52Z"/>
      </svg>
      <span key={number} className={short ? 'github-full' : undefined}>{number ?? (status === 'loading' ? '…' : '–')}</span>
      {short && <span className="github-short">{short}</span>}
    </span>
  </a>
}
