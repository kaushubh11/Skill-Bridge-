// jsdom has no IntersectionObserver or matchMedia, so tests use small stand-ins.
globalThis.IntersectionObserver = class {
  constructor(callback) { this.callback = callback }
  observe(target) { this.callback([{ isIntersecting: true, target }]) }
  unobserve() {}
  disconnect() {}
}
window.matchMedia = (query) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} })
window.scrollTo = () => {}
