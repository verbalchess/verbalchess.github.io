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

// 23 -> "twenty three" (1 to 99)
export function wordsForNumber(n) {
  if (n < 10)
    return UNITS[n]
  if (n < 20)
    return TEENS[n - 10]
  const tens = Object.keys(TENS).find((word) => TENS[word] == Math.floor(n / 10) * 10)
  return (n % 10) ? tens + " " + UNITS[n % 10] : tens
}

// ---- bigger numbers, for ratings: "seventeen hundred", "one thousand two
// hundred", "eleven hundred fifty", "1700". Every number in the words, in order.
export const RATING_WORD_LIST = [...UNITS, "oh", ...TEENS, ...Object.keys(TENS), "hundred", "thousand"].join(" ")

export function numbersFromWords(words) {
  const found = []
  let i = 0
  // a number below a hundred at words[i], or -1
  const small = () => {
    const word = words[i]
    if (TEENS.includes(word)) { i++; return 10 + TEENS.indexOf(word) }
    if (TENS[word]) {
      i++
      const unit = UNITS.indexOf(words[i])
      if (unit > 0) { i++; return TENS[word] + unit }
      return TENS[word]
    }
    const unit = UNITS.indexOf(word)
    if (unit > 0) { i++; return unit }
    return -1
  }
  while (i < words.length) {
    if (/^\d+$/.test(words[i])) { found.push(Number(words[i])); i++; continue }
    let total = 0, part = small()
    if (part < 0 && words[i] != "thousand" && words[i] != "hundred") { i++; continue }
    if (part < 0) part = 1
    if (words[i] == "thousand") {
      total += part * 1000; i++
      part = small()
      if (part < 0 && words[i] == "hundred") part = 1
    }
    if (part > 0 && words[i] == "hundred") {
      total += part * 100; i++
      part = small()
    }
    if (part > 0) total += part
    found.push(total)
  }
  return found
}

// A puzzle rating said any of three ways, or null when the words don't make
// one between low and high:
//   "seventeen hundred twenty four", "one thousand seven hundred twenty four"
//   "seventeen twenty four" (two numbers of 10-99 in a row, as ratings are usually said)
//   "one seven two four" (three or four digits in a row; "zero" or "oh" for 0)
export function ratingFromWords(words, low = 400, high = 3000) {
  const inRange = (n) => n >= low && n <= high
  // digits
  const digit = (w) => (w == "oh") ? 0 : UNITS.indexOf(w)
  for (let i = 0; i < words.length; i++) {
    let j = i, n = 0
    while (j < words.length && digit(words[j]) >= 0 && j - i < 4) { n = n * 10 + digit(words[j]); j++ }
    if (j - i >= 3 && inRange(n) && (j >= words.length || digit(words[j]) < 0))
      return n
  }
  const numbers = numbersFromWords(words)
  // the whole number
  const whole = numbers.find(inRange)
  if (whole != null)
    return whole
  // "seventeen twenty four"
  for (let i = 0; i + 1 < numbers.length; i++) {
    const n = numbers[i] * 100 + numbers[i + 1]
    if (numbers[i] >= 4 && numbers[i] <= 30 && numbers[i + 1] >= 10 && numbers[i + 1] <= 99 && inRange(n))
      return n
  }
  return null
}
