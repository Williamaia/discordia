import '@testing-library/jest-dom/vitest'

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
