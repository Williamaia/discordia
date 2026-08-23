import '@testing-library/jest-dom/vitest'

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
