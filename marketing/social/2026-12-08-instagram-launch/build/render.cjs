// Renders every slide to PNG at its real output size, light and dark.  node build/render.cjs [post]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs')
const posts = require('./posts.cjs'); const out = path.join(__dirname, '..')
;(async () => {
  const browser = await chromium.launch()
  for (const [post, { size = [1080, 1350], slides }] of Object.entries(posts)) {
    if (process.argv[2] && process.argv[2] !== post) continue
    fs.mkdirSync(path.join(out, post), { recursive: true })
    for (const mode of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1 })
      for (const [i, s] of slides.entries()) {
        await page.goto('about:blank')
        await page.goto('file://' + path.join(__dirname, 'slide.html') + '#' + encodeURIComponent(JSON.stringify({ ...s, mode })))
        await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))) })
        const over = await page.evaluate(() => [...document.querySelectorAll(".slide,.body,.frame,.label")].filter(e => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2).map(e => e.className))
        if (over.length) console.log('OVERFLOW', post, i + 1, over)
        await page.screenshot({ path: path.join(out, post, `${s.name || 'slide-' + (i + 1)}-${size[0]}x${size[1]}-${mode}.png`) })
      }
      await page.close()
    }
  }
  await browser.close()
})()
