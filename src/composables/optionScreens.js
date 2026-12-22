// The Options screens, the Verbal Chess way, for a screen with MultiOptions and SingleOption
// in its template: the options, then a list for the one chosen. choices() gives
//   [{ key, heading, headingWords, values, display, displayWords, current, currentString }]
// and pick(key, value) keeps a choice. show(which) switches the screen: "options", "option"
// (a list) or "" (done).
import { ref } from 'vue'
import { buildWordListFromChoiceList } from '@/composables/wordlistSupport.js'

export function useOptionScreens({ choices, pick, show, setWords, setMuted, explain }) {
  const options = ref([])
  const values = ref([])
  const heading = ref("")
  const selected = ref("")
  let chosen = 0
  const all = () => choices().map((option, index) => ({ ...option, index }))

  function open() {
    options.value = all()
    setWords(buildWordListFromChoiceList(options.value.map((o) => o.headingWords)))
    show("options")
  }
  function openOption(i) {
    chosen = i
    const option = all()[i]
    heading.value = option.heading
    values.value = option.values.map((value, n) => ({ index : n, name : option.display[n], words : option.displayWords[n],
                                                      id : value, radio : "" + value }))
    selected.value = "" + option.current
    setWords(buildWordListFromChoiceList(option.displayWords))
    show("option")
  }
  function pickValue(n) {
    const option = all()[chosen]
    selected.value = "" + option.values[n]
    pick(option.key, option.values[n])
  }
  function button(what, done) {
    if (what == "done") done()
    else if (what == "mute" || what == "listen") setMuted(what == "mute")
    else if (what == "explain") explain()
  }
  return { options, values, heading, selected, open, openOption, pickValue, reopen : () => openOption(chosen),
           optionsButton : (what) => button(what, () => show("")), optionButton : (what) => button(what, open) }
}
