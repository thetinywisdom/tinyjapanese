// Every slide of the set. Copy is the Writer's, verbatim; {漢|かな} is furigana, [[…]] is Japanese.
const T = (t, c = 't-l') => ({ t, c })
module.exports = {
  'profile': { size: [1080, 1080], slides: [
    { name: 'a-stones', type: 'profile', stone: 220, kana: false },
    { name: 'b-stones-kana', type: 'profile', stone: 220, kana: true } ] },
  'template': { slides: [
    { name: '1-text', type: 'text', lines: [T('I knew N3 kanji but could barely put a sentence together.')] },
    { name: '2-screenshot', type: 'shot', label: 'The verb form: [[{食|た}べる → {食|た}べて]]', img: 'teform', w: 800 },
    { name: '3-closing', type: 'close', url: true, lines: [T('Kanji, verb forms and grammar together.', 't-m'), T('Your little path into Japanese.', 't-m soft')] } ] },
  'post-1-your-story': { slides: [
    { type: 'text', lines: [T('I knew N3 kanji but could barely put a sentence together.')] },
    { type: 'text', lines: [T('My Japanese was stuck for more than two years.')] },
    { type: 'text', lines: [T('What worked was my tutor.', 't-m'), T("A question, my answer, then what's right, what's wrong, and why.", 't-m soft')] },
    { type: 'text', lines: [T("I couldn't learn that way on my own.", 't-l soft'), T('So I made Komichi.', 't-l')] },
    { type: 'shot', label: '', img: 'note', w: 888, nolabel: true },
    { type: 'close', url: true, lines: [T('Kanji, verb forms and grammar together.', 't-m'), T('Your little path into Japanese.', 't-m soft')] } ] },
  'post-3-can-you-read-this': { slides: [
    { type: 'text', lines: [T('食べても<br>いいですか。', 'jp jp-hero'), T('Can you read this?', 't-m soft')] },
    { type: 'shot', label: 'The kanji: [[食]]', img: 'sheet', cls: 'sheet', w: 600 },
    { type: 'shot', label: 'The verb form: [[{食|た}べる → {食|た}べて]]', img: 'teform', w: 800 },
    { type: 'shot', label: 'The grammar: [[てもいい]]', img: 'grammar', w: 650 },
    { type: 'close', url: true, lines: [T('Learning kanji unlocks the basics of Japanese.', 't-m soft'), T('Understanding grammar lets you use it.', 't-m')] } ] },
  'post-6-whats-inside': { slides: [
    { type: 'text', lines: [T("What's inside Komichi today", 't-xl')] },
    { type: 'text', lines: [T('208', 'num'), T('kana', 't-l')] },
    { type: 'text', lines: [T('2,012', 'num'), T('kanji, N5 to N1', 't-l')] },
    { type: 'text', lines: [T('5,531', 'num'), T('words', 't-l')] },
    { type: 'text', lines: [T('579', 'num'), T('grammar patterns.', 't-l'), T('N2 and N1 grammar <span class="tag">Beta</span>', 't-s soft')] },
    { type: 'text', lines: [T('100', 'num'), T('practice verbs, each form with its rule', 't-l')] },
    { type: 'close', lines: [T('Free up to N5.', 't-m'), T('Get your invite at getkomichi.com', 't-m soft')] } ] },
  'x': { size: [1600, 900], slides: [{ name: 'lesson', type: 'x', w: 600 }] },
}
