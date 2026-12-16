// localStorage 讀寫，全部包在 try/catch（無痕模式、容量滿、被封鎖時都不讓網站壞掉）
const PREFIX = 'chuzou:'

export function load(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    return raw == null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // 存不進去就算了，demo 仍可在本次瀏覽中運作
  }
}
