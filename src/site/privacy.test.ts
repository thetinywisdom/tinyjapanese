// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { PRIVACY_UPDATED } from './dates'
import { fillPage } from './shell'

// The Privacy page with the app and the beta on both phones (Copywriter, Dec 24: build 10, then Android), word for word, and
// the App Store (Copywriter, Dec 27: website-support-privacy.md, part 2, changes 1 to 5).
const source = readFileSync(new URL('privacy/index.html', import.meta.url), 'utf8')
const html = fillPage(source, '/privacy/', { updated: '2026-12-30' })
const text = (part: string) => part.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
const paragraphs = [...html.matchAll(/<(p|li)>([\s\S]*?)<\/\1>/g)].map((m) => text(m[2]))
const section = (title: string) => {
  const start = html.indexOf(`<h2>${title}</h2>`)
  expect(start, title).toBeGreaterThan(-1)
  const end = html.indexOf('<h2>', start + 1)
  return html.slice(start, end === -1 ? undefined : end)
}

it('says in its description that it covers the waitlist, the app and the beta', () => {
  expect(html).toContain('<meta name="description" content="What Nobimichi collects from the waitlist, the app and the beta, who handles it, and how to have it deleted." />')
})

it('has the app and the beta first, before the waitlist, and every other part as before', () => {
  expect([...html.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1])).toEqual([
    'The app',
    'The App Store',
    'The beta',
    'What I collect',
    'How I use it',
    'What you get on the waitlist',
    'Who handles it',
    'How long I keep it',
    'Cookies and visitor statistics',
    'Your choices',
    'Children',
    'Who runs Nobimichi',
    'Changes to this page',
  ])
})

it('says at the top that the app sends nothing unless you send feedback, and what Apple and Google show during the beta', () => {
  expect(paragraphs.slice(0, 3)).toEqual([
    'Last updated: December 30, 2026',
    expect.stringMatching(/^I use your email address to send you your beta invite/),
    'The app sends me nothing unless you send feedback, and you don’t need an account to learn. During the beta, Apple and Google show me crash reports and some information about how the app is used. If you have the app from the App Store, Apple shows me that only if you share analytics with app developers.',
  ])
})

it('explains the app: progress on the phone, the lessons from GitHub, a report by email, and feedback from Settings', () => {
  const app = section('The app')
  expect([...app.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]))).toEqual([
    'Your progress is saved on your phone, and I never see it. If you back up your phone, for example to iCloud or your Google account, the backup can include your progress.',
    'When you choose how to start, the app downloads the lessons from GitHub, a Microsoft company. After that, when you open the app, it asks GitHub if there are newer words and kanji: 30 days after the last download or check, and once after each app update. If you have no internet then, it tries again after a day. Newer words and kanji download only when you tap “Download”. If you change the language in Settings, the app downloads the lessons in that language once, after you tap “Download”. Each time the app asks GitHub for something, GitHub gets your IP address, a number that identifies your internet connection. It gets nothing about you or your learning. I can only see how many times each file was downloaded.',
    '“Report a mistake” opens an email to support@nobimichi.com in your own mail app. Some test versions of the app write to support@getkomichi.com instead. The app version, its build number and your kind of phone (iPhone or Android) are already in the email. If you report a kanji, a word or another item, the item and its meaning are there too, and so is the lesson page if you were in a lesson. You add your own words, and you choose if you send it. If you do, I get your email address and what’s in the email.',
    '“Send feedback” in Settings sends me your text from inside the app. The app version, its build number and your kind of phone (iPhone or Android) go with it, and your email address if you give one. Nothing about your learning is sent. It goes through Cloudflare and arrives in my support mailbox as an email. I use it only to read it and, if you gave your email address, to answer you.',
    // Copywriter, Jan 1, 2027, part 8b: the age group on both phones, as the iOS and Android Engineers built it (Android 5).
    'Where a law asks for it, the app asks for your age group. On iPhone, it asks your phone. On Android, it asks Google Play. The app doesn’t ask for your birthday. The groups are usually under 13, 13 to 15, 16 to 17, and 18 or older, but on iPhone some laws use others. The app never saves the answer or sends it to me: it asks again each time it starts. So the answer isn’t in any backup, not even a backup of your phone. If the answer says you may be under 13, the app doesn’t show “Send feedback” or “Report a mistake”, so I don’t get personal data from a child. If the app gets no answer, you see both buttons.',
  ])
  // Reports go to support@nobimichi.com from build 12 on; iPhone build 11 and the Android test still write to the old
  // address (Copywriter, Dec 27, change 6). Both are links, so Cloudflare leaves them readable.
  expect(app.replace(/<!--\/?email_off-->/g, '')).toContain('opens an email to <a href="mailto:support@nobimichi.com">support@nobimichi.com</a> in your own mail app. Some test versions of the app write to <a href="mailto:support@getkomichi.com">support@getkomichi.com</a> instead.')
})

it('lists what TestFlight sends during the beta on iPhone, with Apple’s own list, and on Android the group, what Google Play shows and feedback', () => {
  const beta = section('The beta')
  expect([...beta.matchAll(/<(p|li)>([\s\S]*?)<\/\1>/g)].map((m) => text(m[2]))).toEqual([
    'On iPhone, the beta runs on TestFlight, Apple’s app for testing iPhone apps before they’re released. While you’re in the beta, Apple sends me information such as:',
    'the day you installed the app, and which version you have;',
    'how many times you opened it, and how many times it crashed (closed by itself because of a problem);',
    'crash logs, which show what the app was doing when it crashed;',
    'your iPhone model, a code that identifies your device, your iOS version and your language.',
    'You can’t turn this off in TestFlight. If you send feedback there, I also get your comments, your screenshots and details such as your mobile carrier, time zone, battery level and free space. Apple has the full list of what TestFlight collects.',
    'If you joined TestFlight with a public link, I don’t see your name or email address unless you give them to me. If TestFlight emailed you the invite, I see both.',
    'Apple lets me use this information only to improve the app. I’m not allowed to share it.',
    // On Android, for the public test (docs/public-test-words.md, part 4): the group, what Google Play shows, and feedback.
    'On Android, the beta runs on Google Play, and you need a Google account to join. Most testers join my Google group for testers themselves. In the group, only I can see your email address. A few people I know are on my list of testers in Google Play instead, with their email address.',
    'Google Play shows me how many people installed the app. If your phone shares usage and diagnostics data with Google, it also shows me when the app crashed, with the phone model, Android version and country.',
    'If you send me feedback through Google Play, I see your stars and what you write. Nobody else on Google Play can see it. Google says it can also share information about your phone and how you use the app with me.',
  ])
  expect(beta).toContain('<a href="https://www.apple.com/legal/privacy/data/en/test-flight/">the full list of what TestFlight collects</a>')
})

it('has the changed lines: the waitlist email, reports and feedback, the 40% for the waitlist only, 5 companies, and how long reports and feedback stay', () => {
  expect(paragraphs).toContain('I don’t use the email address you give for the waitlist for anything else, and I don’t sell it.')
  expect(paragraphs[paragraphs.indexOf('I don’t use the email address you give for the waitlist for anything else, and I don’t sell it.') + 1]).toBe(
    'If you send a report or feedback, I use your email address only to answer it.',
  )
  expect(paragraphs).toContain(
    'Everyone who joins the waitlist before paid plans open gets 40% off paid plans. You’ll see the full price and your price before you pay. I’ll send the 40% off by email, so I can’t send it to you if you’ve left the waitlist.',
  )
  const who = section('Who handles it')
  expect([...who.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1])).toEqual([
    '<b>Kit</b> keeps the waitlist and sends the emails.',
    'This website, and the part that receives feedback from the app, run on <b>Cloudflare</b>, which counts page views. Your email address and your phone choice pass through it on the way to Kit, and feedback from the app passes through it on the way to my mailbox. Cloudflare’s logs include the IP address of each visitor and of each phone that sends feedback, for up to 31 days. An IP address is a number that identifies your internet connection.',
    '<b>Apple</b> runs the App Store and TestFlight, and shows me the information listed in “The App Store” and “The beta”.',
    '<b>Google</b> runs Google Play and shows me the information listed in “The beta”.',
    '<b>GitHub</b> keeps the lessons the app downloads, and gets your IP address each time the app asks for them.',
  ])
  expect(text(who)).toContain('All 5 companies are in the United States, so your data may be handled there.')
  const keep = [...section('How long I keep it').matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]))
  expect(keep.at(-1)).toBe('When you send a report or feedback, I delete it when I no longer need it to fix something or to answer you, and 12 months after it arrived at the latest.')
})

it('says what Apple shows from the App Store, and how to turn it off', () => {
  expect([...section('The App Store').matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]))).toEqual([
    'When you get Nobimichi from the App Store, Apple shows me how many people saw its page and downloaded it, and from which countries. It doesn’t tell me who they are.',
    'If you share analytics with app developers, Apple also shows me how often the app is opened, and crash reports with your phone model and iOS version. You can turn this on or off at any time on your phone: Settings, Privacy & Security, Analytics & Improvements, “Share With App Developers”.',
    'If you rate or review the app on the App Store, I see your stars, what you write and the name you chose for reviews, as everyone can.',
  ])
})

it('has its date at one marker, filled in when it goes online, and stops a release without it', () => {
  expect(source).toContain('<p>Last updated: <!--privacy-updated--></p>')
  expect(source).not.toMatch(/\b20\d\d\b/)
  expect(() => fillPage(source, '/privacy/', { release: true, updated: '' })).toThrow(/Privacy page has no date yet/)
  expect(PRIVACY_UPDATED).toMatch(/^$|^\d{4}-\d{2}-\d{2}$/)
  // The age group on Android goes online with Android 5, planned for January 1, 2027 (PM, Jan 1). Another day changes this first.
  expect(fillPage(source, '/privacy/', { release: true })).toContain('<p>Last updated: January 1, 2027</p>')
  // A preview on this Mac shows a plain gap while it is empty.
  expect(fillPage(source, '/privacy/', { updated: '' })).toContain('<p>Last updated: [date]</p>')
})

// Copywriter, Dec 27, change 7: the invite went to the whole waitlist on Dec 25, so no sentence speaks as if no email was sent.
it('no longer speaks as if no email has been sent', () => {
  for (const line of [
    'Kit, the service that sends my emails, can record which ones you open and which links you click.',
    'Kit can also record:',
    'your invite to the beta;',
    'You can also write there to leave the waitlist.',
  ])
    expect(paragraphs.some((p) => p === line || p.endsWith(' ' + line)), line).toBe(true)
  expect(text(html)).not.toMatch(/Once I start sending emails|when the beta is ready for you|before the first email/)
})

it('has no straight apostrophes in its words', () => {
  expect(paragraphs.filter((p) => p.includes("'"))).toEqual([])
})

it('says under Children that the app hides feedback and reports on both phones when the answer says you may be under 13', () => {
  expect([...section('Children').matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]))).toEqual([
    'Nobimichi isn’t made for children under 13, and I don’t knowingly collect their email addresses. The app hides “Send feedback” and “Report a mistake” if the answer about your age group says you may be under 13. If a child has joined the waitlist, write to me and I’ll delete their email address.',
  ])
})

it('no longer says that only the iPhone asks for the age group', () => {
  const age = paragraphs.filter((p) => /age group|under 13/.test(p))
  expect(age.length).toBeGreaterThan(1)
  for (const p of age) expect(p).not.toMatch(/On iPhone, (where|the app hides)|your phone (says|for your age group)/)
})
