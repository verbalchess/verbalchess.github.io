
import { getLanguageString } from "@/composables/translationText";
import { brand, IS_CHESSVIS } from "@/composables/appFlavour.js";
import { storage } from "@/composables/profileStorage.js";
import { VOICE_POSSIBLE } from "@/composables/voicePossible.js";
import { kidsWords } from "@/kids/kidsText.js";

// Button labels are translated word by word ("Give Up": "rendir arriba"), the words a
// voice user says (Henry: a compromise, for the other languages). With voice off (the
// ChessVis build, Touch Only), nobody says them, so a label of several words that has a
// translation as a whole phrase shows that instead ("Rendirse").
function wholeLabels() {
  try { return IS_CHESSVIS || !VOICE_POSSIBLE || storage.getItem("useVoice") == "no" } catch (e) { return IS_CHESSVIS }
}

var languageInUse = "en"

// One-word button labels whose whole-label translation is another phrase's (see
// translateEnglishWords). With voice on, the label stays the word that is said.
const BUTTON_SENSE = { "Check" : "Check Work" }

const foreignLanguageToEnglishMap = new Map()

// accumulate all the foreign words to make sure they are valid for the recognizer
const completeWordMap = new Map()

const englishToForeignMap = new Map();
const phraseMap = new Map()

var noTranslationWordArray = []
var noTranslationPhraseArray = []

function isPunctuationChar(char) {
  const punctuationChars = [".", ",", ":", ";", "!", "?", "'", '"', "-", "(", ")", "[", "]", "{", "}"];
  return punctuationChars.includes(char);
}

export function translateForeignWords(string) {

  const words = string.split(" ")
  var outputWords = []
  for (var i = 0; i < words.length; i++) {
    const english = foreignLanguageToEnglishMap.get(words[i])
    if (english == null)
      outputWords.push(words[i])
    else {
      outputWords.push(english)
    }
  }
  const outputString = outputWords.join(" ")
  return (outputString)
}

export function translateEnglishWords(string,isWordList,asIs) {

  if (languageInUse == "en")
    return (string)

  // if a wordlist, then build the reverse map while here
  if (isWordList == true)
    foreignLanguageToEnglishMap.clear()
  else if (!asIs && string.includes(" ") && phraseMap.has(string) && wholeLabels())
    return brand(phraseMap.get(string))
  else if (!asIs && !string.includes(" ") && /^[A-Z]/.test(string) && wholeLabels()) {
    // a button's one word can mean something else as a spoken chess word: "Check" is
    // "check my answer", and word by word it came out as the check on a king ("Jaque",
    // "Schach"; Henry, Dec 29, seen in the store screenshots of Who's Guarding Whom)
    if (BUTTON_SENSE[string] && phraseMap.has(BUTTON_SENSE[string]))
      return brand(phraseMap.get(BUTTON_SENSE[string]))
    // a one-word label, capitalized as in English ("Preferencias", not "preferencias")
    const word = translateEnglishWords(string.toLowerCase(), false, true)
    return word.charAt(0).toUpperCase() + word.slice(1)
  }

  const words = string.split(" ")
  var outputWords = []
  var outputWord = ""
  for (var i = 0; i < words.length; i++) {
    var word = words[i].toLowerCase()

    // In labels, set brackets and punctuation aside and translate the word
    // inside: "(strength" -> "(fuerza". Numbers and single letters (files,
    // as in "Pawn (f)") stay as they are.
    var wordBefore = ""
    var wordAfter = ""
    const firstOutput = outputWords.length
    if (isWordList != true) {
      const parts = word.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u)
      wordBefore = parts[1]
      word = parts[2]
      wordAfter = parts[3]
      if (word == "" || /^[\d.,]+$/.test(word) || (word.length == 1 && wordBefore + wordAfter != "")) {
        outputWords.push(wordBefore + word + wordAfter)
        continue
      }
    }

    // find the english word
    const oneString = englishToForeignMap.get(word)

    // english word doesn't exist, convert to uppercase to flag it.
    if (oneString == null) {
      if (isPunctuationChar(oneString) == false)
        console.log("***** ENGLISH WORD NOT IN LIST -> ",word)
      outputWord = word.toUpperCase()
      outputWords.push(outputWord)

      // put something on the reverse map
      if (isWordList == true)
        foreignLanguageToEnglishMap.set(outputWord,word)

      // if a spoken word and on the development machine, save up all the spoken words
      if (isWordList && import.meta.env.MODE !== 'production')
        completeWordMap.set(outputWord,outputWord)
    }
    else {
        // the english word is mapped to the foreign language. send back the foreign equivalent
        
        // if the foreign language string has an embedded space (multiple words map)
        //.       for wordlist - use all multiple choices and map each word to the one english word
        //.       if not wordlist - use the first one

        if (oneString.includes(" ")) {
          const foreignWords = oneString.split(" ")
          if (isWordList == false)
            outputWords.push(foreignWords[0])
          else {
            for (var j=0; j < foreignWords.length; j++) {
              outputWords.push(foreignWords[j])
              foreignLanguageToEnglishMap.set(foreignWords[j],word)   
            }
            if (import.meta.env.MODE !== 'production')
              completeWordMap.set(word,word)
          }
        }
        else { 
          outputWords.push(oneString)

          // it's a spoken word, need to reverse map it to get the english back
          if (isWordList == true)
            foreignLanguageToEnglishMap.set(oneString,word)    

          if (isWordList && import.meta.env.MODE !== 'production')
            completeWordMap.set(word,word)
        }
    }
    if (wordBefore != "")
      outputWords[firstOutput] = wordBefore + outputWords[firstOutput]
    if (wordAfter != "")
      outputWords[outputWords.length - 1] += wordAfter
  }
  const outputString = outputWords.join(" ")

  if (import.meta.env.MODE !== 'production') {
    var keys = Array.from( completeWordMap.keys() )
    keys.sort()
    //console.log(JSON.stringify(keys, null, 1))
  }

  return (outputString)
}

// keepName: leave "Verbal Chess" as it is in the ChessVis build too, for the few lines that
// speak of Verbal Chess itself (the ChessVis landing page's "Why Is It Free?")
export function translatePhrase(string, keepName) {
  const named = keepName ? (text) => text : brand
  if (languageInUse == "en")
    return named(kidsWords(string))         // (Fun Text, when it's on)
  const oneString = phraseMap.get(string)
  if (oneString == null)
      return named(string.toUpperCase())
  return named(oneString)
}

export function setTranslationLanguage(language) {
  languageInUse = language

  const jsonArrays = getLanguageString()
  const rawJson = jsonArrays[0]
  const phraseJson = jsonArrays[1]

  englishToForeignMap.clear()
  phraseMap.clear()

  for (var i = 0; i < rawJson.length; i++) {
    const oneEntry = rawJson[i]
    if (oneEntry[language] == null) {
      console.log("********************************* no translation",language,oneEntry)
    }
    else
    englishToForeignMap.set(oneEntry.en,oneEntry[language].toLowerCase())
  }

  for (var i = 0; i < phraseJson.length; i++) {
    const oneEntry = phraseJson[i]
    phraseMap.set(oneEntry.en,oneEntry[language])
  }

  //console.log(englishToForeignMap)
  //console.log(phraseMap)

  // var stringArray = []
  // phraseMap.forEach((value, key) => {
  //   stringArray.push(key)
  // });
  // const jsonString = JSON.stringify(stringArray);
  // console.log(jsonString)
}



