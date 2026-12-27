// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { fillPage, termsStart } from './shell'
import { TERMS_START } from './dates'

// The Terms of use in English (Copywriter: disclaimer-words.md, part 6) and in Indonesian (Indonesian Copywriter:
// terms-id.md, "The text"), word for word, with curly quotes as on the Privacy page. The blocks EN and ID are those texts,
// taken over by a script; each page is checked against its own.
const text = (part: string) => part.replace(/<!--[^>]*-->/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8')

// en from the Copywriter's text
const EN = {
  "title": "Terms of use",
  "dateline": "These terms start on {date}.",
  "heads": [
    "1. What these terms cover",
    "2. What Nobimichi is",
    "3. Your health",
    "4. No promise that it’s complete",
    "5. The most we pay",
    "6. What is never limited",
    "7. If you’re under 18",
    "8. If you live outside Japan",
    "9. Changes to these terms",
    "10. Which law applies",
    "11. Courts",
    "12. If one part isn’t valid"
  ],
  "lines": [
    "These terms are for the Nobimichi app, on any phone or tablet, free or paid. Nobimichi is run by one person in Japan. In these terms, “we” means that person, and “you” means the person who uses the app. To reach us, write to support@nobimichi.com. If you ask, we send you our legal name and address without delay. On iPhone and iPad, Apple’s standard license also applies. If it says something different about what’s in the app or what we pay, these terms count.",
    "Nobimichi teaches Japanese. Its sentences are examples for learning. They are not medical, legal or safety advice. Staff in Japan may ask other questions, or ask in a different way. The right answer for you may not be in the app.",
    "If you don’t fully understand a question about allergies, medicine you take, an illness, pregnancy or breastfeeding, don’t guess. Ask for an interpreter, or bring someone who speaks Japanese. If you’re alone, you can call the Japan Visitor Hotline: 050-3816-2787. Its staff speak English, Chinese and Korean. Always follow the pharmacist, the doctor and the instructions that come with the medicine, not the app. In an emergency in Japan, call 119.",
    "We work to keep Nobimichi correct. But we don’t promise that it’s complete, right or up to date, or that it always works. If you find a mistake, tell us at support@nobimichi.com, and we look at it. You decide whether to use a sentence from the app.",
    "Except where we acted on purpose or with gross negligence, the most we have to pay you for loss or damage is the amount you paid for Nobimichi in the 12 months before it happened, or 10,000 yen, whichever is higher. This limit doesn’t apply to death or injury.",
    "The limit in point 5 never applies if we acted on purpose or with gross negligence, or to death or injury. If you live outside Japan, it also doesn’t limit anything that the law of the country where you live says can’t be limited.",
    "Before you use the app, a parent or guardian needs to read these terms and agree to them. Before you buy anything in the app, they need to agree to that purchase too.",
    "If you live outside Japan, you keep the rights that the law of the country where you live gives you.",
    "We may change these terms in one of two cases:",
    "The change is good for learners.",
    "The change fits the purpose of our agreement with you, and it is reasonable.",
    "Before a change starts, we publish on this page what changes, the new text and the date it starts.",
    "Japanese law applies to these terms. This doesn’t take away the protection that the law of the country where you live gives you.",
    "Courts in Japan can decide disputes about these terms. If you live outside Japan, you may also have the right to go to court in the country where you live.",
    "If a court decides that one part of these terms isn’t valid, the rest stays valid."
  ]
}
// end en

// id from the Copywriter's text
const ID = {
  "title": "Ketentuan penggunaan",
  "dateline": "Ketentuan ini berlaku mulai {tanggal}.",
  "heads": [
    "1. Apa yang diatur di sini",
    "2. Apa itu Nobimichi",
    "3. Kesehatanmu",
    "4. Kami tidak berjanji bahwa isinya lengkap",
    "5. Jumlah paling banyak yang kami bayar",
    "6. Yang tidak pernah dibatasi",
    "7. Kalau umurmu di bawah 18 tahun",
    "8. Kalau kamu tinggal di luar Jepang",
    "9. Perubahan ketentuan ini",
    "10. Hukum yang berlaku",
    "11. Pengadilan",
    "12. Kalau ada bagian yang tidak sah"
  ],
  "lines": [
    "Ketentuan ini berlaku untuk aplikasi Nobimichi, gratis atau berbayar, di ponsel atau tablet apa pun. Nobimichi dikelola oleh satu orang di Jepang. Dalam ketentuan ini, “kami” berarti orang itu, dan “kamu” berarti orang yang memakai aplikasi ini. Untuk menghubungi kami, kirim email ke support@nobimichi.com. Kalau kamu meminta nama resmi dan alamat kami, kami akan segera mengirimkannya. Di iPhone dan iPad, lisensi standar Apple juga berlaku. Kalau lisensi itu mengatakan hal yang berbeda soal isi aplikasi atau soal jumlah yang kami bayar, yang berlaku adalah ketentuan ini.",
    "Nobimichi mengajarkan bahasa Jepang. Kalimat-kalimatnya adalah contoh untuk belajar. Kalimat-kalimat itu bukan nasihat medis, hukum, atau keselamatan. Petugas di Jepang bisa saja menanyakan hal lain, atau bertanya dengan cara yang berbeda. Jawaban yang tepat untukmu mungkin tidak ada di aplikasi.",
    "Kalau kamu tidak sepenuhnya mengerti pertanyaan tentang alergi, obat yang kamu minum atau pakai, penyakit, kehamilan, atau menyusui, jangan menebak. Mintalah bantuan penerjemah, atau ajak orang yang bisa berbahasa Jepang. Kalau kamu sendirian, kamu bisa menelepon Japan Visitor Hotline: 050-3816-2787. Stafnya berbahasa Inggris, Mandarin, dan Korea. Selalu ikuti kata apoteker, kata dokter, dan petunjuk yang disertakan dengan obatnya, bukan aplikasi ini. Dalam keadaan darurat di Jepang, telepon 119.",
    "Kami berusaha supaya isi Nobimichi tetap benar. Tapi kami tidak berjanji bahwa isinya lengkap, benar, atau sesuai dengan keadaan terbaru. Kami juga tidak berjanji bahwa aplikasinya selalu berfungsi. Kalau kamu menemukan kesalahan, beri tahu kami di support@nobimichi.com, dan kami akan memeriksanya. Kamu sendiri yang memutuskan mau memakai kalimat dari aplikasi atau tidak.",
    "Kecuali kalau kami bertindak dengan sengaja atau dengan kelalaian berat, jumlah paling banyak yang harus kami bayar kepadamu untuk kerugian atau kerusakan adalah jumlah yang kamu bayar untuk Nobimichi dalam 12 bulan sebelum kerugian atau kerusakan itu terjadi, atau 10.000 yen, tergantung mana yang lebih besar. Batas ini tidak berlaku untuk kematian atau cedera.",
    "Batas di poin 5 tidak pernah berlaku kalau kami bertindak dengan sengaja atau dengan kelalaian berat. Batas itu juga tidak pernah berlaku untuk kematian atau cedera. Kalau kamu tinggal di luar Jepang, batas itu juga tidak berlaku untuk apa pun yang menurut hukum di negara tempat kamu tinggal tidak boleh dibatasi.",
    "Sebelum kamu memakai aplikasi ini, salah satu orang tua atau walimu harus membaca ketentuan ini dan menyetujuinya. Sebelum kamu membeli apa pun di aplikasi, salah satu orang tua atau walimu juga harus menyetujui pembelian itu.",
    "Kalau kamu tinggal di luar Jepang, kamu tetap punya hak yang diberikan oleh hukum di negara tempat kamu tinggal.",
    "Kami boleh mengubah ketentuan ini dalam salah satu dari dua keadaan berikut:",
    "Perubahannya baik untuk orang yang belajar dengan Nobimichi.",
    "Perubahannya sesuai dengan tujuan perjanjian antara kami dan kamu, dan juga wajar.",
    "Sebelum sebuah perubahan mulai berlaku, kami mengumumkannya di halaman ini: apa yang berubah, teks yang baru, dan tanggal mulai berlakunya.",
    "Hukum yang berlaku untuk ketentuan ini adalah hukum Jepang. Tapi kamu tidak kehilangan perlindungan yang diberikan oleh hukum di negara tempat kamu tinggal.",
    "Pengadilan di Jepang berwenang memutuskan perselisihan tentang ketentuan ini. Kalau kamu tinggal di luar Jepang, kamu mungkin juga berhak mengajukan perselisihan itu ke pengadilan di negara tempat kamu tinggal.",
    "Kalau pengadilan memutuskan bahwa salah satu bagian ketentuan ini tidak sah, bagian-bagian lainnya tetap sah."
  ]
}
// end id

const PAGES = [
  { lang: 'en', path: '/terms/', file: 'terms/index.html', words: EN, date: 'December 30, 2026', tab: 'Terms of use: Nobimichi', other: ['/id/terms/', 'id', 'Bahasa Indonesia'], footLabel: 'Terms of use' },
  { lang: 'id', path: '/id/terms/', file: 'id/terms/index.html', words: ID, date: '30 Desember 2026', tab: 'Ketentuan penggunaan: Nobimichi', other: ['/terms/', 'en', 'English'], footLabel: 'Ketentuan penggunaan' },
] as const

describe.each(PAGES)('the Terms at $path', ({ lang, path, file, words, date, tab, other, footLabel }) => {
  const source = read(file)
  const html = fillPage(source, path, { start: '2026-12-30' })
  const main = html.slice(html.indexOf('<main>'), html.indexOf('</main>'))

  it('is in its own language, with its title in the tab', () => {
    expect(html).toContain(`<html lang="${lang}" class="sky day">`)
    expect(html).toContain(`<title>${tab}</title>`)
  })

  it('has the title and the 12 points in order', () => {
    expect(text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(main)![1])).toBe(words.title)
    expect([...main.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1])).toEqual(words.heads)
    expect(words.heads).toHaveLength(12)
  })

  it('says when the terms start, then has every sentence word for word, with the two cases of point 9 as a list', () => {
    const lines = [...main.matchAll(/<(p|li)>([\s\S]*?)<\/\1>/g)].map((m) => text(m[2]))
    expect(lines).toEqual([words.dateline.replace(/\{(date|tanggal)\}/, date), ...words.lines])
    expect([...main.matchAll(/<li>/g)]).toHaveLength(2)
  })

  it('links to the other language at the top, before the title, and tells search engines about both', () => {
    const [href, hreflang, name] = other
    const link = `<a href="${href}" hreflang="${hreflang}" lang="${hreflang}">${name}</a>`
    expect(main).toContain(link)
    expect(main.indexOf(link)).toBeLessThan(main.indexOf('<h1'))
    for (const [l, p] of [['en', '/terms/'], ['id', '/id/terms/']]) expect(html).toContain(`<link rel="alternate" hreflang="${l}" href="https://nobimichi.com${p}" />`)
  })

  it('links the support address, and gives no other way to reach anyone: only one person in Japan and the email', () => {
    expect(main.match(/<a href="mailto:support@nobimichi\.com">support@nobimichi\.com<\/a>/g)).toHaveLength(2)
    expect(new Set(text(main).match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g))).toEqual(new Set(['support@nobimichi.com']))
  })

  it('makes both phone numbers tappable, as in the app, without changing how they read', () => {
    expect(main).toContain('<a href="tel:+815038162787">050-3816-2787</a>')
    expect(main).toContain('<a href="tel:119">119</a>')
    expect(main.match(/href="tel:/g)).toHaveLength(2)
  })

  it('has no straight quotes or apostrophes in its words', () => {
    expect(text(main)).not.toMatch(/['"]/)
  })

  it('has the start date at one marker, and no year or placeholder written by hand', () => {
    expect(source).toContain(words.dateline.replace(/\{(date|tanggal)\}/, '<!--terms-start-->'))
    // The hotline number has digits of its own, so only a year counts.
    expect(source).not.toMatch(/\b20\d\d\b|\{date\}|\{tanggal\}/)
  })

  it('has its own Terms link in the footer, marked as the page you are on', () => {
    expect(html).toContain(`<a href="${path}" aria-current="page">${footLabel}</a>`)
  })
})

it('says in its description what the terms cover (Copywriter, Dec 27)', () => {
  expect(read('terms/index.html')).toContain('<meta name="description" content="The rules for using the Nobimichi app: why its sentences aren’t medical advice, the most we pay, your rights, and which law applies." />')
})

// The home page has its footer in Home.tsx; Home.test.tsx checks it there.
it('is in the footer of the English pages, beside Privacy and Support', () => {
  for (const [path, file] of [['/privacy/', 'privacy/index.html'], ['/credits/', 'credits/index.html'], ['/terms/', 'terms/index.html'], ['/support/', 'support/index.html']]) {
    const foot = /<footer class="foot">([\s\S]*?)<\/footer>/.exec(fillPage(read(file), path, { start: '2026-12-30' }))![1]
    expect([...foot.matchAll(/href="([^"]+)"/g)].map((m) => m[1]), path).toEqual(['/privacy/', '/terms/', '/support/', '/credits/'])
  }
})

// Indonesian Copywriter, Dec 27: the app's own words, and it says which pages are in English, so nobody is surprised after the tap.
it('has an Indonesian footer on the Indonesian page, leading to its own Terms', () => {
  const foot = /<footer class="foot">([\s\S]*?)<\/footer>/.exec(fillPage(read('id/terms/index.html'), '/id/terms/', { start: '2026-12-30' }))![1]
  expect([...foot.matchAll(/<a ([^>]*)>([^<]+)<\/a>/g)].map((m) => [m[1], m[2]])).toEqual([
    ['href="/privacy/" hreflang="en"', 'Privasi (bahasa Inggris)'],
    ['href="/id/terms/" aria-current="page"', 'Ketentuan penggunaan'],
    ['href="/support/" hreflang="en"', 'Bantuan (bahasa Inggris)'],
    ['href="/credits/" hreflang="en"', 'Sumber (bahasa Inggris)'],
  ])
})

it('says in the Indonesian description what the terms cover (Indonesian Copywriter, Dec 27)', () => {
  expect(read('id/terms/index.html')).toContain('<meta name="description" content="Aturan memakai aplikasi Nobimichi: kenapa kalimatnya bukan nasihat medis, jumlah paling banyak yang kami bayar, hakmu, dan hukum yang berlaku." />')
})

describe('the start date', () => {
  it('is written out as on the Privacy page, and in Indonesian on the Indonesian page', () => {
    expect(termsStart('2026-12-30', 'release')).toBe('December 30, 2026')
    expect(termsStart('2027-01-05', 'release')).toBe('January 5, 2027')
    expect(termsStart('2026-12-30', 'release', 'id')).toBe('30 Desember 2026')
    expect(termsStart('2027-01-05', 'release', 'id')).toBe('5 Januari 2027')
  })

  it('stops a release while it is empty or not a real date, in both languages', () => {
    expect(() => termsStart('', 'release')).toThrow(/start date/)
    expect(() => termsStart('', 'release', 'id')).toThrow(/start date/)
    expect(() => termsStart('2026-13-01', 'release')).toThrow(/start date/)
    expect(() => termsStart('2026-02-30', 'release')).toThrow(/start date/)
    expect(() => termsStart('30 December', 'release')).toThrow(/start date/)
    for (const [path, file] of [['/terms/', 'terms/index.html'], ['/id/terms/', 'id/terms/index.html']])
      expect(() => fillPage(read(file), path, { release: true, start: '' }), path).toThrow(/start date/)
  })

  it('shows a plain gap in a preview on this Mac while it is empty', () => {
    expect(termsStart('', 'preview')).toBe('[start date]')
    expect(termsStart('', 'preview', 'id')).toBe('[start date]')
  })

  it('is filled in at one place only, as a date or still empty', () => {
    expect(TERMS_START).toMatch(/^$|^\d{4}-\d{2}-\d{2}$/)
  })
})
