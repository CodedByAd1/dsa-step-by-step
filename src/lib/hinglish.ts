import type { About } from '../engine/types.ts'

export interface Hinglish {
  about: About
  /** In the order of the topic's own legend. */
  legend: string[]
  /** Each English sentence of the steps, with a name in braces for each part that changes. */
  say: Record<string, string>
  /** What a changing part becomes, if it is not a number or a term. */
  words: Record<string, string>
}

/** Returns a function that puts the note of a step into Hinglish. A sentence that is not listed stays in English. */
export function translator({ say, words }: Pick<Hinglish, 'say' | 'words'>) {
  const rules = Object.entries(say).map(([from, to]) => ({
    to,
    match: new RegExp(`^${from.replace(/[.?+*()|[\]^$]/g, '\\$&').replace(/\{(\w+)\}/g, '(?<$1>[^.,:]+)')}$`),
  }))
  return (note: string) => note.split(/(?<=[.?]) /).map(sentence => {
    for (const { match, to } of rules) {
      const found = match.exec(sentence)
      if (found) return to.replace(/\{(\w+)\}/g, (_, name) => words[found.groups![name]] ?? found.groups![name])
    }
    return sentence
  }).join(' ')
}

// Each word in Hindi letters. The third part is for English voices: a spelling that makes them say it right.
// The spellings were chosen by comparing the sounds that Microsoft Heera makes with the Hindi sounds.
// shortcut: the Hindi words of the AVL page only. A word that is missing here is read as English.
const HINDI = new Map(`
aa आ, aage आगे aagay, aakar आकर aakerr, aata आता aathaa, ab अब ahb, agli अगली ugli, aur और or, baad बाद, baar बार, barabar बराबर baraabur, bachi बची buhchee,
bada बड़ा, badalta बदलता badultha, badi बड़ी buddee, ban बन bun, bas बस, chahiye चाहिए chahhie, chhota छोटा, dete देते deythay, do दो tho, dono दोनों donoe,
doosra दूसरा, ek एक, gaya गया, hai है, hain हैं, har हर, hat हट hut, hata हटा, hissa हिस्सा, ho हो, ise इसे issay, iska इसका, iske इसके iscay, isliye इसलिए issliay,
jaane जाने, jaata जाता jaathaa, jaate जाते jaathay, jagah जगह juggaa, jaise जैसे jaysay, jhuk झुक, jhuka झुका, jise जिसे jissay, jitna जितना jitnaa, jo जो, ka का,
karein करें karey, karne करने kernay, karte करते kerthay, ke के, khaali खाली, ki की, ko को, koi कोई, kuch कुछ, lamba लंबा lumba, leta लेता laythaa, liye लिए liay,
maante मानते maanthe, mein में, mil मिल, nahi नहीं nuhhee, neeche नीचे neechay, pehla पहला paihla, pehle पहले, phir फिर, rehta रहता raihta, sake सके sakay, se से,
shuru शुरू shuroo, taraf तरफ thurraf, theek ठीक teek, ulti उल्टी ooltee, upar ऊपर oopar, usme उसमें uss-may, utna उतना uthna, wahan वहाँ wuhaa, yaani यानी, yeh यह,
zyada ज़्यादा zyaada`.split(',').map(entry => {
  const [word, letters, sound = word] = entry.trim().split(' ')
  return [word, { letters, sound }]
}))
const respell = (text: string, as: 'letters' | 'sound') => text.replace(/[A-Za-z]+/g, word => HINDI.get(word.toLowerCase())?.[as] ?? word)

/** Hindi words in their own letters, because Hindi voices read those best. Terms such as "root" stay as they are. */
export const forHindiVoice = (text: string) => respell(text, 'letters')
/** An English voice reads "ab" as "A B" and "neeche" as "neech", so it gets other spellings. */
export const forEnglishVoice = (text: string) => respell(text, 'sound')
