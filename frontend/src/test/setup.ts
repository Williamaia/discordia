import '@testing-library/jest-dom/vitest'

const memory = new Map<string, string>()
const localStorageMock: Storage = {
  get length() {
    return memory.size
  },
  clear() {
    memory.clear()
  },
  getItem(key) {
    return memory.get(key) ?? null
  },
  key(index) {
    return [...memory.keys()][index] ?? null
  },
  removeItem(key) {
    memory.delete(key)
  },
  setItem(key, value) {
    memory.set(String(key), String(value))
  },
}
Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: localStorageMock,
})

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
})

HTMLCanvasElement.prototype.getContext = () => null

Object.defineProperty(window, 'MediaStream', {
  writable: true,
  value: class MediaStream {
    getTracks() {
      return []
    }
    getAudioTracks() {
      return []
    }
    getVideoTracks() {
      return []
    }
    addTrack() {}
  },
})
