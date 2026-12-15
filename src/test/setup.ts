import '@testing-library/jest-dom/vitest'

// jsdom has no showModal and close yet. These do what the browser's do for a test: open, close, and say so.
// The site's own tests run without a page, so there's no dialog to teach.
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
}
