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
    { type: 'close', url: true, lines: [T('Know the kanji, then use them.', 't-l')] } ] },
  'post-6-whats-inside': { slides: [
    { type: 'text', lines: [T("What's inside Komichi today", 't-xl')] },
    { type: 'text', lines: [T('208', 'num'), T('kana', 't-l')] },
    { type: 'text', lines: [T('2,012', 'num'), T('kanji, N5 to N1', 't-l')] },
    { type: 'text', lines: [T('4,960', 'num'), T('words', 't-l')] },
    { type: 'text', lines: [T('579', 'num'), T('grammar patterns.', 't-l'), T('N2 and N1 grammar <span class="tag">Beta</span>', 't-s soft')] },
    { type: 'text', lines: [T('100', 'num'), T('verbs to practice.', 't-l'), T('Every form has its rule.', 't-l soft')] },
    { type: 'close', brand: true, lines: [T('Free up to N5.', 't-m'), T('Get your invite at getkomichi.com', 't-m soft')] } ] },
  // Post 1 "My story", final copy from the Writer (2026-12-09). Same words in all 3; only the look changes.
  'post-1-review/a-quiet-pages': { slides: [
    { type: 'text', lines: [T('{二|に}{年|ねん}{以|い}{上|じょう}', 'jp jp-line'), T('For more than two years, my Japanese was stuck.', 't-l')] },
    { type: 'text', lines: [T('I knew N3 kanji.', 't-l'), T('But I could barely put a sentence together.', 't-l soft')] },
    { type: 'text', lines: [T('I tried apps, online courses and lessons.', 't-l'), T('I still felt like I was not going anywhere.', 't-l soft')] },
    { type: 'text', lines: [T('Then I found what works for me.', 't-l'), T('My tutor asks a question.', 't-l soft'), T('I answer.', 't-l soft')] },
    { type: 'text', lines: [T("She tells me what's right, what's wrong, and why.", 't-l'), T('The "why" was the part I was missing.', 't-l soft')] },
    { type: 'text', lines: [T('But I could not learn that way on my own.', 't-l soft'), T('So I made Komichi.', 't-l')] },
    { type: 'shot', label: 'Learn from every exercise.', big: true, img: 'hint', w: 840 } ] },
  'post-1-review/b-japanese-first': { slides: [
    { type: 'text', lines: [T('{二|に}{年|ねん}{以|い}{上|じょう}', 'jp jp-hero ruby'), T('For more than two years, my Japanese was stuck.', 't-m soft')] },
    { type: 'text', lines: [T('I knew N3 kanji.', 't-xl'), T('But I could barely put a sentence together.', 't-l soft')] },
    { type: 'text', lines: [T('I tried apps, online courses and lessons.', 't-l'), T('I still felt like I was not going anywhere.', 't-l soft')] },
    { type: 'text', lines: [T('Then I found what works for me.', 't-l'), T('My tutor asks a question.', 't-l soft'), T('I answer.', 't-l soft')] },
    { type: 'text', lines: [T("She tells me what's right, what's wrong, and <b>why</b>.", 't-l'), T('The "why" was the part I was missing.', 't-l soft')] },
    { type: 'text', lines: [T('But I could not learn that way on my own.', 't-l soft'), T('So I made Komichi.', 't-l')] },
    { type: 'shot', label: 'Learn from every exercise.', big: true, img: 'hint', w: 840 } ] },
  'post-1-review/c-logo-reveal': { slides: [
    { type: 'text', lines: [T('{二|に}{年|ねん}{以|い}{上|じょう}', 'jp jp-hero ruby'), T('For more than two years, my Japanese was stuck.', 't-m soft')] },
    { type: 'text', lines: [T('I knew N3 kanji.', 't-xl'), T('But I could barely put a sentence together.', 't-l soft')] },
    { type: 'text', lines: [T('I tried apps, online courses and lessons.', 't-l'), T('I still felt like I was not going anywhere.', 't-l soft')] },
    { type: 'text', lines: [T('Then I found what works for me.', 't-l'), T('My tutor asks a question.', 't-l soft'), T('I answer.', 't-l soft')] },
    { type: 'text', lines: [T("She tells me what's right, what's wrong, and <b>why</b>.", 't-l'), T('The "why" was the part I was missing.', 't-l soft')] },
    { type: 'close', lines: [T('But I could not learn that way on my own.', 't-m soft'), T('So I made Komichi.', 't-m')] },
    { type: 'shot', label: 'Learn from every exercise.', big: true, img: 'hint', w: 840 } ] },
  // Post 3 and Post 5, final copy from the Writer (2026-12-09), on the layouts Brian picked
  'post-3-final': { slides: [
    { type: 'text', lines: [T('食べても<br>いいですか。', 'jp jp-hero'), T('Can you read this?', 't-m soft')] },
    { type: 'shot', label: 'You know [[食]]. It means "eat".', img: 'sheet', cls: 'sheet', w: 600 },
    { type: 'shot', label: 'But [[{食|た}べて]] is a verb form.', img: 'teform', w: 800 },
    { type: 'shot', label: 'And [[てもいい]] is grammar.<br>It means "it\'s OK to".', img: 'grammar', w: 650 },
    { type: 'close', url: true, lines: [T('Now you can read it:', 't-m soft'), T('{食|た}べてもいいですか。', 'jp jp-line'), T('"Is it OK to eat?"', 't-l'), T('Know the kanji, then use them.', 't-m')] } ] },
  'post-5-final': { slides: [
    { type: 'text', lines: [T('{少|すこ}しずつ。', 'jp jp-hero ruby fit'), T('Little by little.', 't-s soft'), T("Some days you have time. Some days you don't. Small steps still add up.", 't-m')] },
    { type: 'shot', label: 'Learn 5 new things.<br>Then 5 more, or stop for today.', img: 'lessonend', w: 420 } ] },
  'x': { size: [1600, 900], slides: [{ name: 'lesson', type: 'x', w: 600 }] },
  // Storyboard: Post 1 in three styles (copy from the Writer, 2026-12-08)
  'storyboard-post-1/a-quiet-page': { slides: [
    { type: 'text', lines: [T('I knew N3 kanji but could barely put a sentence together.')] },
    { type: 'text', lines: [T('My Japanese was stuck for more than two years.')] },
    { type: 'text', lines: [T('Then my tutor did something simple.', 't-m'), T("A question, my answer, then what's right, what's wrong, and why.", 't-m soft')] },
    { type: 'text', lines: [T("I couldn't learn that way on my own.", 't-l soft'), T('So I made Komichi.', 't-l')] },
    { type: 'shot', nolabel: true, img: 'hint', w: 888 },
    { type: 'close', lines: [T('Kanji, verb forms and grammar together.', 't-m'), T('Your little path into Japanese.', 't-m soft')] } ] },
  'storyboard-post-1/b-answer-note': { slides: [
    { type: 'shot', label: 'How do you read this [[日]]?', big: true, img: 'question', w: 888 },
    { type: 'text', lines: [T('Did you say [[ひ]]?', 't-xl')] },
    { type: 'shot', nolabel: true, img: 'hint', w: 888 },
    { type: 'text', lines: [T('For more than two years, no app told me why.', 't-m soft'), T('My tutor did.', 't-m')] },
    { type: 'text', lines: [T("She asks. I answer. She tells me what's right, what's wrong, and why.", 't-m'), T('I could not do that alone.', 't-m soft')] },
    { type: 'close', brand: true, lines: [T('So I made Komichi.', 't-m'), T('Learn from every exercise.', 't-m soft')] } ] },
  'storyboard-post-1/c-inside-the-answer': { slides: [
    { type: 'text', top: true, lines: [T('{食|た}べてもいいですか。', 'jp jp-line'), T('I know this kanji.', 't-l')] },
    { type: 'text', top: true, lines: [T('{食|た}<span class="dim">べてもいいですか。</span>', 'jp jp-line'), T('[[食]]. To eat. I learned that one.', 't-l')] },
    { type: 'text', top: true, lines: [T('{食|た}べてもいいですか。', 'jp jp-line'), T("So why can't I read the sentence?", 't-l')] },
    { type: 'text', top: true, lines: [T('<span class="dim">{食|た}</span>べてもいい<span class="dim">ですか。</span>', 'jp jp-line'), T("I'd never learned [[{食|た}べて]], or [[てもいい]].", 't-m'), T('I had the kanji and nothing to use it with.', 't-m soft')] },
    { type: 'text', lines: [T('That was me for more than two years.', 't-m'), T('N3 kanji, and I could barely put a sentence together.', 't-m soft')] },
    { type: 'close', lines: [T('So I made Komichi.', 't-m'), T('It teaches kanji, verb forms and grammar together.', 't-m soft')] } ] },
  // Storyboard: Post 5 "A week away", three layouts
  'storyboard-post-5/a-two-slides-card': { slides: [
    { type: 'text', lines: [T('{久|ひさ}しぶり。', 'jp jp-hero ruby fit'), T("It's been a while.", 't-s soft'), T('I took a week off.<br>This is what was waiting.', 't-m')] },
    { type: 'shot', nolabel: true, img: 'week-review', w: 888 } ] },
  'storyboard-post-5/b-one-image': { slides: [
    { type: 'shot', label: '<span class="jp" style="font-size:120px;line-height:190px;margin:0">{久|ひさ}しぶり。</span><br><span class="soft" style="font-size:52px;line-height:64px;display:block">It\'s been a while.</span><span style="font-size:64px;line-height:76px;display:block;margin-top:24px">I took a week off.<br>This is what was waiting.</span>', big: true, img: 'week-review', w: 760 } ] },
  'storyboard-post-5/c-two-slides-today': { slides: [
    { type: 'text', lines: [T('{久|ひさ}しぶり。', 'jp jp-hero ruby fit'), T("It's been a while.", 't-s soft'), T('I took a week off.<br>This is what was waiting.', 't-m')] },
    { type: 'shot', nolabel: true, img: 'week-today', cls: 'screen', w: 500 } ] },
  // Post 5, "at your own pace": three options from the Writer (2026-12-09)
  'post-5-options/a-sukoshizutsu': { slides: [
    { type: 'text', lines: [T('{少|すこ}しずつ。', 'jp jp-hero ruby fit'), T('Little by little.', 't-s soft'), T('Learn 5.<br>Then 5 more, or stop.', 't-m')] },
    { type: 'shot', nolabel: true, img: 'lessonend', w: 540 } ] },
  'post-5-options/b-yukkuri': { slides: [
    { type: 'text', lines: [T('ゆっくり。', 'jp jp-hero'), T('Slowly is fine.', 't-s soft'), T('Reviews come in short rounds. Start one when you want.', 't-m')] },
    { type: 'shot', nolabel: true, img: 'week-review', w: 888 } ] },
  'post-5-options/c-kyou-wa-koko-made': { slides: [
    { type: 'text', lines: [T('{今日|きょう}はここまで。', 'jp jp-hero ruby fit'), T("That's all for today.", 't-s soft'), T('You choose how much to learn each day.', 't-m')] },
    { type: 'shot', nolabel: true, img: 'lessonend-top', w: 720 } ] },
  // Post 3, three layouts (copy: the Writer, 2026-12-09)
  'post-3-options/a-label-and-element': { slides: [
    { type: 'text', lines: [T('食べても<br>いいですか。', 'jp jp-hero'), T('Can you read this?', 't-m soft')] },
    { type: 'shot', label: 'The kanji: [[食]]', img: 'sheet', cls: 'sheet', w: 600 },
    { type: 'shot', label: 'The verb form: [[{食|た}べる → {食|た}べて]]', img: 'teform', w: 800 },
    { type: 'shot', label: 'The grammar: [[てもいい]]', img: 'grammar', w: 650 },
    { type: 'close', url: true, lines: [T('Know the kanji, then use them.', 't-l')] } ] },
  'post-3-options/b-sentence-on-top': { slides: [
    { type: 'text', lines: [T('食べても<br>いいですか。', 'jp jp-hero'), T('Can you read this?', 't-m soft')] },
    { type: 'shot', above: '<span class="dim"></span>{食|た}<span class="dim">べてもいいですか。</span>', label: 'The kanji: [[食]]', img: 'sheet', cls: 'sheet', w: 440 },
    { type: 'shot', above: '<span class="dim"></span>{食|た}べて<span class="dim">もいいですか。</span>', label: 'The verb form: [[{食|た}べる → {食|た}べて]]', img: 'teform', w: 700 },
    { type: 'shot', above: '<span class="dim">{食|た}べ</span>てもいい<span class="dim">ですか。</span>', label: 'The grammar: [[てもいい]]', img: 'grammar', w: 480 },
    { type: 'close', url: true, lines: [T('Know the kanji, then use them.', 't-l')] } ] },
  'post-3-options/c-zoom-on-the-detail': { slides: [
    { type: 'text', lines: [T('食べても<br>いいですか。', 'jp jp-hero'), T('Can you read this?', 't-m soft')] },
    { type: 'shot', label: 'The kanji: [[食]]', img: 'sheet-zoom', cls: 'sheet fade', w: 888 },
    { type: 'shot', label: 'The verb form: [[{食|た}べる → {食|た}べて]]', img: 'teform-zoom', cls: 'fade', w: 888 },
    { type: 'shot', label: 'The grammar: [[てもいい]]', img: 'grammar-zoom', cls: 'fade', w: 760 },
    { type: 'close', url: true, lines: [T('Know the kanji, then use them.', 't-l')] } ] },
  // Post 6, three layouts (copy: the Writer, 2026-12-09)
  'post-6-options/a-big-numbers': { slides: [
    { type: 'text', lines: [T("What's inside Komichi today", 't-xl')] },
    { type: 'text', lines: [T('208', 'num'), T('kana', 't-l')] },
    { type: 'text', lines: [T('2,012', 'num'), T('kanji, N5 to N1', 't-l')] },
    { type: 'text', lines: [T('4,960', 'num'), T('words', 't-l')] },
    { type: 'text', lines: [T('579', 'num'), T('grammar patterns.', 't-l'), T('N2 and N1 grammar <span class="tag">Beta</span>', 't-s soft')] },
    { type: 'text', lines: [T('100', 'num'), T('verbs to practice.', 't-l'), T('Every form has its rule.', 't-l soft')] },
    { type: 'close', brand: true, lines: [T('Free up to N5.', 't-m'), T('Get your invite at getkomichi.com', 't-m soft')] } ] },
  'post-6-options/b-numbers-and-real-tiles': { slides: [
    { type: 'text', lines: [T("What's inside Komichi today", 't-xl')] },
    { type: 'text', lines: [T('208', 'num'), T('kana', 't-l')], img: 'row-kana', imgw: 888 },
    { type: 'text', lines: [T('2,012', 'num'), T('kanji, N5 to N1', 't-l')], img: 'row-kanji', imgw: 888 },
    { type: 'text', lines: [T('4,960', 'num'), T('words', 't-l')], img: 'row-words', imgw: 888 },
    { type: 'text', lines: [T('579', 'num'), T('grammar patterns.', 't-l'), T('N2 and N1 grammar <span class="tag">Beta</span>', 't-s soft')], img: 'row-grammar', imgw: 888 },
    { type: 'text', lines: [T('100', 'num'), T('verbs to practice.', 't-l'), T('Every form has its rule.', 't-l soft')], img: 'row-verbs', imgw: 888 },
    { type: 'close', brand: true, lines: [T('Free up to N5.', 't-m'), T('Get your invite at getkomichi.com', 't-m soft')] } ] },
  // Post 6, story version (copy from the content strategist, 2026-12-09): problem, twist, then the numbers
  'post-6-story': { slides: [
    { type: 'text', lines: [T('{漢字|かんじ}', 'jp jp-hero ruby fit'), T('I knew N3 kanji.', 't-m'), T('I still could not make a sentence.', 't-m soft')] },
    { type: 'text', lines: [T('I tried apps, courses and lessons.', 't-l'), T('Each one taught me only one thing.', 't-l soft')] },
    { type: 'text', lines: [T('Then I saw the real problem.', 't-m'), T('It was not kanji.', 't-m'), T('I did not know the grammar or the verb forms.', 't-m soft')] },
    { type: 'text', lines: [T('So I put all of it in one place.', 't-l'), T('That is Komichi.', 't-l soft')] },
    { type: 'stats', stats: [{ n: '208', l: 'kana', img: 'row-kana', w: 600 }, { n: '2,012', l: 'kanji, N5 to N1', img: 'row-kanji', w: 600 }, { n: '4,960', l: 'words', img: 'row-words', w: 600 }] },
    { type: 'stats', stats: [{ n: '579', l: 'grammar patterns', sub: 'N2 and N1 grammar <span class="tag">Beta</span>', img: 'row-grammar', w: 860 }, { n: '100', l: 'verbs to practice', sub: 'Every form with its rule.', img: 'row-verbs', w: 860 }] },
    { type: 'close', brand: true, lines: [T('Learn it all at your own pace.', 't-m'), T('Free up to N5.', 't-m soft'), T('Get your invite at getkomichi.com', 't-m soft')] } ] },
  'post-6-review/b-one-by-one': { slides: [
    { type: 'text', lines: [T('{漢字|かんじ}', 'jp jp-hero ruby fit'), T('I knew N3 kanji.', 't-m'), T('I still could not make a sentence.', 't-m soft')] },
    { type: 'text', lines: [T('I tried apps, courses and lessons.', 't-l'), T('Each one taught me only one thing.', 't-l soft')] },
    { type: 'text', lines: [T('Then I saw the real problem.', 't-m'), T('It was not kanji.', 't-m'), T('I did not know the grammar or the verb forms.', 't-m soft')] },
    { type: 'text', lines: [T('So I put all of it in one place.', 't-l'), T('That is Komichi.', 't-l soft')] },
    { type: 'text', lines: [T('208', 'num'), T('kana', 't-l')], img: 'row-kana', imgw: 888 },
    { type: 'text', lines: [T('2,012', 'num'), T('kanji, N5 to N1', 't-l')], img: 'row-kanji', imgw: 888 },
    { type: 'text', lines: [T('4,960', 'num'), T('words', 't-l')], img: 'row-words', imgw: 888 },
    { type: 'text', lines: [T('579', 'num'), T('grammar patterns', 't-l'), T('N2 and N1 grammar <span class="tag">Beta</span>', 't-s soft')], img: 'row-grammar', imgw: 888 },
    { type: 'text', lines: [T('100', 'num'), T('verbs to practice', 't-l'), T('Every form with its rule.', 't-l soft')], img: 'row-verbs', imgw: 888 },
    { type: 'close', brand: true, lines: [T('Learn it all at your own pace.', 't-m'), T('Free up to N5.', 't-m soft'), T('Get your invite at getkomichi.com', 't-m soft')] } ] },
  'post-6-review/c-rows-tell-the-story': { slides: [
    { type: 'text', lines: [T('{漢字|かんじ}', 'jp jp-hero ruby fit'), T('I knew N3 kanji.', 't-m'), T('I still could not make a sentence.', 't-m soft')], img: 'row-kanji-n3', imgw: 888 },
    { type: 'text', lines: [T('I tried apps, courses and lessons.', 't-l'), T('Each one taught me only one thing.', 't-l soft')] },
    { type: 'text', lines: [T('Then I saw the real problem.', 't-m'), T('It was not kanji.', 't-m'), T('I did not know the grammar or the verb forms.', 't-m soft')], img: 'row-grammar-n3', imgw: 888 },
    { type: 'text', lines: [T('So I put all of it in one place.', 't-l'), T('That is Komichi.', 't-l soft')] },
    { type: 'stats', stats: [{ n: '208', l: 'kana', img: 'row-kana-n3', w: 600 }, { n: '2,012', l: 'kanji, N5 to N1', img: 'row-kanji-n3', w: 600 }, { n: '4,960', l: 'words', img: 'row-words-n3', w: 600 }] },
    { type: 'stats', stats: [{ n: '579', l: 'grammar patterns', sub: 'N2 and N1 grammar <span class="tag">Beta</span>', img: 'row-grammar-n3b', w: 860 }, { n: '100', l: 'verbs to practice', sub: 'Every form with its rule.', img: 'row-verbs-later', w: 700 }] },
    { type: 'close', brand: true, lines: [T('Learn it all at your own pace.', 't-m'), T('Free up to N5.', 't-m soft'), T('Get your invite at getkomichi.com', 't-m soft')] } ] },
  'post-6-options/c-one-real-tile': { slides: [
    { type: 'text', lines: [T("What's inside Komichi today", 't-xl')] },
    { type: 'text', lines: [T('208', 'num'), T('kana', 't-l')], pre: true, img: 'tile-kana', imgh: 340 },
    { type: 'text', lines: [T('2,012', 'num'), T('kanji, N5 to N1', 't-l')], pre: true, img: 'tile-kanji', imgh: 340 },
    { type: 'text', lines: [T('4,960', 'num'), T('words', 't-l')], pre: true, img: 'tile-words', imgh: 300 },
    { type: 'text', lines: [T('579', 'num'), T('grammar patterns.', 't-l'), T('N2 and N1 grammar <span class="tag">Beta</span>', 't-s soft')], pre: true, img: 'tile-grammar', imgh: 300 },
    { type: 'text', lines: [T('100', 'num'), T('verbs to practice.', 't-l'), T('Every form has its rule.', 't-l soft')], pre: true, img: 'tile-verbs', imgh: 300 },
    { type: 'close', brand: true, lines: [T('Free up to N5.', 't-m'), T('Get your invite at getkomichi.com', 't-m soft')] } ] },
}
