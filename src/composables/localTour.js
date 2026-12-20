// The Explanation Tour without the server (connectionStore.useServer false).
//
// The tour pages already ship with the app (public/assets/doc_html, with
// translations in deepl/). get5_verbal_tour.php reads those same files and
// splits them at their <section> tags; this does the same in the browser and
// answers with the same JSON fields, so ExplainTour.vue's processing is unchanged.
// As in the PHP (in_array on the section's attribute values):
//   an attribute whose value is exactly "title" (class="title")  the tour's title
//   an attribute whose value is exactly "new"   (class="new")    a "new" page -> new0, ...
//   anything else, including class="all" and class="new all"     a page       -> page0, ...

import { brand } from "@/composables/appFlavour.js"
import { useConnectionStore } from "@/stores/connectionStore"

// With voice off (the ChessVis build, or Verbal's Touch Only), a screen's help is its touch
// page if it has one: <screen>_touch.html (deepl/<screen>_touch_<lang>.html), the whole tour
// on one scrolling page without the voice commands (Henry, Dec 20). A screen without one
// keeps its tour. "mainnew" (Show New Info) uses main's.
const TOUCH_ALIASES = { mainnew : "main" }
function voiceOff() {
  try { return useConnectionStore().getUseVoice == "no" } catch (e) { return false }
}

const DOC_DIRECTORY = "/assets/doc_html"

async function fetchPage(url) {
  const response = await fetch(url)
  return response.ok ? await response.text() : null
}

// formData: screen, language (as sent to get5_verbal_tour.php).
export async function localTourPages(formData, callback) {
  const screen = String(formData.screen || "")
  const language = String(formData.language || "en")

  let source = null
  if (/^[A-Za-z0-9_]+$/.test(screen) && voiceOff()) {
    const touch = (TOUCH_ALIASES[screen] || screen) + "_touch"
    if (language != "en")
      source = await fetchPage(DOC_DIRECTORY + "/deepl/" + touch + "_" + language + ".html")
    if (source == null)
      source = await fetchPage(DOC_DIRECTORY + "/" + touch + ".html")
    if (source != null && !/<section/i.test(source))     // (a missing file answered with the app's index page)
      source = null
  }
  if (source == null && /^[A-Za-z0-9_]+$/.test(screen)) {
    if (language != "en")
      source = await fetchPage(DOC_DIRECTORY + "/deepl/" + screen + "_" + language + ".html")
    if (source == null)          // no translation yet: the English page, as the server does
      source = await fetchPage(DOC_DIRECTORY + "/" + screen + ".html")
  }

  const reply = { page_count : 0, new_count : 0, title : "The Explanation Tour", language : language }

  if (source == null) {
    reply.page_count = 1
    reply.page0 = "<h3>Explanation</h3><p>Sorry, there is no explanation for this screen yet.</p>"
    callback(reply)
    return
  }

  source = brand(source)                 // the ChessVis build: its own name in the help pages
  const page = new DOMParser().parseFromString(source, "text/html")
  for (const section of page.querySelectorAll("section")) {
    const values = Array.from(section.attributes).map((attribute) => attribute.value)
    if (values.includes("title"))
      reply.title = section.innerHTML
    else
    if (values.includes("new"))
      reply["new" + reply.new_count++] = section.innerHTML
    else
      reply["page" + reply.page_count++] = section.innerHTML
  }
  callback(reply)
}
