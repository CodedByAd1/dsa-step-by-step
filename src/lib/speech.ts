/** A sentence with its signs written as words, so that every voice reads them the same way. */
// shortcut: only the signs of the AVL page, add the others when more pages get a voice.
export const spoken = (text: string) => text.replace(/−\s*(?=\d)/g, 'minus ').replace(/\+(?=\d)/g, 'plus ').replace(/\b([LR])([LR])\b/g, '$1 $2')

type Voice = Pick<SpeechSynthesisVoice, 'lang' | 'name' | 'localService'>
/** The best English voice of this device: Indian English first, then one that sounds natural, then one that needs no internet. For Hinglish, a Hindi voice comes before all of them. */
export function bestVoice<V extends Voice>(voices: V[], hindi = false): V | undefined {
  const worth = (v: V) => (/^hi/i.test(v.lang) ? 8 : 0) + (/^en[-_]IN/i.test(v.lang) ? 4 : 0) + (/natural/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0)
  return voices.filter(v => (hindi ? /^(en|hi)/i : /^en/i).test(v.lang)).sort((a, b) => worth(b) - worth(a))[0]
}
