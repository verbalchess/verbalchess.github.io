// Numbers said in words, up to ninety-nine: "five", "twelve", "twenty three".

const UNITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
const TEENS = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen",
               "eighteen", "nineteen"]
const TENS = { twenty : 20, thirty : 30, forty : 40, fifty : 50, sixty : 60, seventy : 70, eighty : 80, ninety : 90 }

export const NUMBER_WORD_LIST = [...UNITS.slice(1), ...TEENS, "twenty", "thirty"].join(" ")

// The first number in the words, or -1. Digits work too ("12").
export function numberFromWords(words) {
  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    if (/^\d+$/.test(word))
      return Number(word)
    if (TEENS.includes(word))
      return 10 + TEENS.indexOf(word)
    if (TENS[word]) {
      const unit = UNITS.indexOf(words[i + 1])
      return TENS[word] + (unit > 0 ? unit : 0)
    }
    const unit = UNITS.indexOf(word)
    if (unit > 0)
      return unit
  }
  return -1
}
