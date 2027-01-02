<template>
  <ion-page id="lessons-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
        <ExplainTour :screen="explainTourScreen" :wordsSpoken="explainTourWordsSpoken" :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                     @toolbar-click="explainTourToolbarClick" />
      </div>

      <!-- the book as a tree: chapters, sections, examples. All have the book's own numbers -->
      <div v-show="showState == SHOW_LIST">
        <TopLine :style="styleTopline" :title="bookTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="topline"/>
        <!-- (EyeGaze Chess, css/eyegaze.css: the rows are big blocks, and the toolbar has Up and Down) -->
        <ion-list id="lesson-list" :style="styleMiddle" class="eg-rows eg-rows-one">
          <ion-item lines="none" class="eg-wide"><ion-label class="le-by">{{ bookBy }}</ion-label></ion-item>
          <ion-item v-for="row in treeRows" :key="row.key" :button="!row.later" :disabled="row.later" :class="'le-level' + row.level"
                    :aria-expanded="row.open == null ? undefined : row.open" @click="pickRow(row)">
            <ion-label class="le-row">
              <span v-if="row.level < 2" class="le-arrow" aria-hidden="true">{{ row.open == null ? "" : row.open ? "▾" : "▸" }}</span>
              {{ row.name }} <span v-if="row.count" class="le-count">{{ row.count }}</span>
              <span v-if="row.done" class="le-good">✓</span>
            </ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="listToolbar" :trigger="0" scroll="lesson-list" @toolbar-click="explainTourInitialize" />
      </div>

      <!-- one lesson -->
      <div v-show="showState == SHOW_LESSON">
        <!-- (squeezed, on a phone: the lesson's name is up here, not on a line of its own) -->
        <TopLine :style="styleTopline" :title="squeezed && heading ? heading : title" :microphoneIsMuted="microphoneIsMuted" @topline-click="topline"/>
        <div :style="styleMiddle">
          <div :style="styleBoard" aria-hidden="true">
            <CMChessboard :fen="boardFen" :validMoves="availableMoves" :orientation="orientation" :boardSize="boardSize"
                          :animateOnePly="animateFen" :flagBadMove="availableMoves.length > 0" :canPromoteToAnyPiece="false"
                          :earlyPick="replying || (mode == ALONE && po.phase.value == po.THINKING)" @early-pick="hurry"
                          :setSquareColor="squareMarks" :arrows="arrows" @board-move="(i) => boardMove(i)" />
          </div>
          <div id="lesson-text" :style="styleTextArea" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }" @scroll="noteMoreBelow">
            <!-- the moves so far stay at the top while the text scrolls (Henry, Dec 23) -->
            <div class="le-top">
              <ReadAloudButton :text="showState == SHOW_LESSON ? newWords : ''" />
              <div class="le-heading">{{ heading }}</div>
              <div v-if="soFar.length && mode != ALONE" id="lesson-moves" role="group" :aria-label="movesSoFar">
                <template v-for="(m, i) in soFar" :key="i"><span :class="{ 'le-m-line' : m.line, 'le-m-last' : i == soFar.length - 1 }">{{ m.text }}</span>{{ " " }}</template>
              </div>
            </div>
            <!-- the lesson: everything that was said stays, the newest at the bottom -->
            <!-- a side line (What if...?): shaded, with its own moves; the lesson waits underneath -->
            <div v-if="aside" role="log" class="le-aside">
              <div class="le-aside-title"><small>{{ sideLine }}</small> {{ aside.line.ask }}<span v-if="aside.line.ours" class="le-ours">{{ notInBook }}</span></div>
              <template v-for="(x, i) in aside.said" :key="i">
                <ion-button v-if="x.line" class="le-whatif eg-big" fill="outline" @click="openLine(x)"><span><small>{{ sideLine }}</small> {{ x.text }}{{ x.seen ? " ✓" : "" }}</span></ion-button>
                <div v-else :class="x.kind"><div v-if="x.kind == 'le-ask' && aside.find && i == lastAsk(aside.said)" class="le-tomove">{{ yourMove }}</div>{{ x.text }}</div>
              </template>
            </div>
            <div v-else-if="mode != ALONE" role="log">
              <template v-for="(x, i) in record" :key="i">
                <ion-button v-if="x.line" class="le-whatif eg-big" fill="outline" :data-box="i" @click="openLine(x)"><span><small>{{ sideLine }}</small> {{ x.text }}{{ x.seen ? " ✓" : "" }}</span></ion-button>
                <div v-else :class="[x.kind, { 'le-old' : isOld(x) }]" :data-box="i"><div v-if="x.kind == 'le-ask' && mode == GUIDED && !choices.length && i == lastAsk(record)" class="le-tomove">{{ yourMove }}</div>{{ x.text }}</div>
              </template>
            </div>
            <template v-else>
              <div v-if="told" class="le-told" aria-live="polite">{{ told }}</div>
              <div v-if="feedback" class="le-feedback" :class="feedbackClass" aria-live="polite">{{ feedback }}</div>
              <div v-if="hintText" class="le-hint">{{ hintText }}</div>
            </template>
            <!-- there is more below (the question may be there): a tap brings it up -->
            <button v-if="moreBelow" class="le-more" type="button" @click="showTheRest">▼ {{ moreWord }}</button>
            <!-- a question without a move: the answer is one of two -->
            <div v-if="choices.length && !aside" class="le-choices eg-big">
              <ion-button v-for="(c, i) in choices" :key="c" size="large" @click="choose(i)">{{ c }}</ion-button>
            </div>
            <MoveList v-if="mode == ALONE" :rows="moveRows" :now="cursor" @go="po.goToMove" />
            <ScoresPanel v-if="scoresShown" :lines="scores" :thinking="scoresThinking" />
          </div>
        </div>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  import { squeezed, roomUnderBoard } from '@/composables/phoneSqueeze.js'
  // Chess Fundamentals (Learn & My Games): Capablanca's book as lessons where the
  // player makes every move (Henry, Dec 22: "as interactive as possible"), with the whole book
  // as a tree: chapters, sections and examples with the book's numbers, any without lessons
  // dimmed. In English. After Chess Fundamentals (1921), shortened.
  //
  // A lesson asks for a move and tells why it's right, in a sentence. Every other move was
  // judged beforehand (scripts/build_lessons.py), so no engine is needed here:
  //   good    as quick: it counts, and then the player makes his move too ("Let's follow...")
  //   slow    it keeps the result: once more, please; the second time it counts, as above
  //   spoils  the reply that punishes it is played, then it's taken back
  // Moves in between that aren't asked for (a game's opening) are a step's lead: they play
  // themselves. who: the player whose moves they are, when it isn't Capablanca.
  // Side lines ("What if he takes the queen?"; for Lasker's Common Sense in Chess, 1895, the
  // second book: Henry, Dec 23) are buttons in the lesson's text: the line plays on the same
  // board, a move or a remark at a time, with moves to find, and then the game goes on where
  // it was. A line can have lines of its own.
  // Hint says the idea first, then shows the move. Then the same position without help
  // (playOn.js, Stockfish at full strength), and another like it: made up for the mates,
  // from real games for the pawns (the Endgame Trainer's Choose the Pieces).

  import { IonPage, IonContent, IonList, IonItem, IonLabel, IonButton } from '@ionic/vue'
  import { ref, shallowRef, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
  import { Chess } from 'chess.js'
  import { BOOKS, bookOf } from '@/lessons/books.js'
  import { translatedBook } from '@/lessons/translate.js'
  import CMChessboard from '@/components/CMChessboard.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import ReadAloudButton from '@/kids/ReadAloudButton.vue'
  import MoveList from '@/components/MoveList.vue'
  import ScoresPanel from '@/components/ScoresPanel.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { doStartupCheck } from '@/composables/startupCheck.js'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { buildStyleToolbar, buildStyleTopline, availableWidthHeight, buildStyleMiddle,
           calculateChessBoardRect, isScreenPortraitOrientation, scrollElement } from '@/composables/screenSize'
  import { buildWordList, parseGameWordsSaid } from '@/composables/parsePlay.js'
  import { buildAvailableMoves } from '@/composables/blindfoldSupport.js'
  import { lessonsDone, markLessonDone, matchLessonsWithLog } from '@/composables/lessonsData.js'
  import { fenToPosition, positionWords, sentenceWords } from '@/composables/boardRebuild.js'
  import { numberFromWords, NUMBER_WORD_LIST } from '@/composables/numberWords.js'
  import { usePlayOn, moveFrom, arrow, uciOf } from '@/composables/playOn.js'
  import { warmUpStockfish } from '@/composables/stockfishEngine.js'
  import { storage } from '@/composables/profileStorage.js'
  import { endgameCombos, askedCombo } from '@/composables/endgameData.js'
  import { markStep } from '@/composables/firstSteps.js'
  import { isInDrill, addOpening } from '@/lessons/toRepertoire.js'
  import { openedFrom, menuToReturnTo } from '@/composables/menuReturn.js'
  import { guideReturn, takeLessonAsked, whatsNext, openNext } from '@/composables/beginnersGuide.js'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted', 'string-to-speak'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 },
    bookId : { type : String, default : BOOKS[0].id }
  })
  const about = bookOf(props.bookId)     // the book's entry in lessons/books.js
  let book = { chapters : [], lessons : [] }                    // (until it's loaded)
  const sideLine = about.beginner ? translatePhrase("Extra") : translatePhrase("Side line")      // ("side line" is a chess player's word)
  const movesSoFar = translatePhrase("The moves so far")
  const notInBook = translatePhrase("Not in the book: worked out with Stockfish.")
  const bookTitle = ref(""), bookBy = ref("")
  // a text with the names or numbers that go in it: phrase("X played Y.", { X : "Lasker", Y : "Nf3" })
  const phrase = (text, parts = {}) => translatePhrase(text).replace(/\b[XY]\b/g, (x) => parts[x] ?? x)

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const isDark = ref(connectionStore.getDarkmode != "light")
  const fileWords = connectionStore.getFileWords
  const languageInUse = connectionStore.getLanguageInUse
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const SHOW_LIST = 0, SHOW_LESSON = 1, SHOW_EXPLAINTOUR = 2
  const showState = ref(SHOW_LIST)
  const LIST_WORDS = "command done explain mute listen scroll up down chapter lecture section example " + NUMBER_WORD_LIST + " forty"
  const LESSON_WORDS = buildWordList("computer", languageInUse) +
        " command done explain mute listen hint say back again repeat read show hide scores try yourself similar own play on new position real games " +
        "bishops knights rooks attacker defender what if next game yes no" + (about.repertoire ? " add drill" : "")
  emit("word-list", LIST_WORDS)
  // (a quiet screen, App.vue: what's said here is asked for)
  // Only the moves are said (Henry, Dec 23: the whole text was far too much). The text is read
  // when it's asked for by voice: "command say"
  const tell = (text) => { if (text) emit('string-to-speak', true, sentenceWords(text, fileWords), true) }
  const sayAsOpponent = (text) => emit('string-to-speak', false, text, true)

  // ---- the tree
  const treeRows = ref([])
  const listToolbar = [{ index : 0, label : translateEnglishWords("Explain"), disabled : false }]
  const OPEN_KEY = about.openKey     // what's open: "c1" a chapter, "s3" a section
  let open = new Set(["c1"])
  try { open = new Set(JSON.parse(storage.getItem(OPEN_KEY)) || ["c1"]) } catch (error) {}
  const lessonOf = (id) => book.lessons.find((l) => l.id == id)
  // a section that is one lesson without an example's number opens that lesson
  const onlyLesson = (section) => section.lessons.length == 1 && !lessonOf(section.lessons[0]).example ? section.lessons[0] : null
  function buildTree() {
    if (!bookTitle.value) return       // (not translated yet)
    const done = lessonsDone()
    const count = (ids) => { const n = ids.filter((id) => done[id]).length; return ids.length && n ? "(" + n + "/" + ids.length + ")" : "" }
    const rows = []
    for (const c of book.chapters) {
      const all = c.sections.flatMap((s) => s.lessons)
      rows.push({ key : "c" + c.no, level : 0, name : (c.label ?? (c.no <= 6 ? translatePhrase("Chapter") + " " + c.no + ". " : "")) + c.name,
                  later : !c.sections.length, open : c.sections.length ? open.has("c" + c.no) : null,
                  count : count(all), done : all.length > 0 && all.every((id) => done[id]) })
      if (!open.has("c" + c.no)) continue
      for (const s of c.sections) {
        const one = onlyLesson(s)
        const isOpen = open.has("s" + s.no)
        rows.push({ key : "s" + s.no, level : 1, name : s.no + ". " + s.name, later : !s.lessons.length, lesson : one,
                    open : one || !s.lessons.length ? null : isOpen, count : one ? "" : count(s.lessons),
                    done : s.lessons.length > 0 && s.lessons.every((id) => done[id]) })
        if (isOpen && !one)
          for (const id of s.lessons)
            rows.push({ key : id, level : 2, name : translatePhrase("Example") + " " + lessonOf(id).example + ": " + lessonOf(id).name, lesson : id, done : !!done[id] })
      }
    }
    treeRows.value = rows
  }
  function pickRow(row) {
    if (row.later) return
    if (row.lesson) openLesson(book.lessons.findIndex((l) => l.id == row.lesson))
    else toggle(row.key)
  }
  function toggle(key, on = !open.has(key)) {
    if (on) open.add(key)
    else open.delete(key)
    try { storage.setItem(OPEN_KEY, JSON.stringify([...open])) } catch (error) {}
    buildTree()
  }
  // "command section three" opens it (and its chapter), or closes it when it's open
  function sectionSaid(no) {
    const chapter = book.chapters.find((c) => c.sections.some((s) => s.no == no))
    const section = chapter && chapter.sections.find((s) => s.no == no)
    if (!section || !section.lessons.length) return
    const one = onlyLesson(section)
    if (one) { pickRow({ lesson : one }); return }
    const shown = open.has("c" + chapter.no)
    toggle("c" + chapter.no, true)
    toggle("s" + no, shown ? undefined : true)
  }
  // one lesson, asked for by the Beginner's Guide (GuideView.vue): the book opens on it, and
  // leaving it goes back to the Guide's page, not to the book's list
  const askedLesson = takeLessonAsked()
  const guidePage = askedLesson ? guideReturn() : ""
  function showList() {
    if (guidePage) { emit("where-next", guidePage); return }
    clearLesson()
    buildTree()
    showState.value = SHOW_LIST
    emit("word-list", LIST_WORDS)
  }

  // ---- one lesson
  const GUIDED = 0, FINISHED = 1, ALONE = 2
  const mode = ref(GUIDED)
  const title = ref("")
  const heading = ref("")
  const told = ref("")                 // what was just explained
  const ask = ref("")                  // what's asked now
  const hintText = ref("")
  const orientation = ref("white")
  const boardSize = ref(100)
  let at = 0                           // the lesson
  let lesson = null
  let endsInMate = false
  let n = 0                            // the step
  let chess = null
  let busy = false                     // moves being shown: the player waits
  let slowTries = 0, hintsGiven = 0
  let run = 0                          // a new number whenever what's still to come is dropped
  let fromLesson = false               // Alone: the lesson's own position (to compare with the book)
  const combosHere = ref([])           // the material the Endgame Trainer has positions of

  const po = usePlayOn({ opponent : () => ({ engine : "stockfish", skill : 20 }), sayAloud : tell, sayText : () => {}, sayAsOpponent, fileWords,
                         classes : { good : "le-good", bad : "le-bad" }, changed : () => aloneChanged() })
  const { boardFen, animateFen, availableMoves, squareMarks, arrows, setMarks, setArrows, feedback, feedbackClass, spoken,
          cursor, rows : moveRows, scoresShown, scores, scoresThinking } = po

  // steps shown one after the other; false when something else has begun
  async function pause(ms) {
    const mine = run
    await new Promise((resolve) => { setTimeout(resolve, ms); endPause = resolve })
    return mine == run
  }
  // After a right move the reply waits a moment. A player who picks up the next piece already
  // doesn't: it's played at once, and the piece stays picked up
  const replying = ref(false)
  let endPause = () => {}, hurried = false
  function hurry() {
    if (!replying.value || hurried) return
    hurried = true
    if (!replyShown) endPause()
  }
  let replyShown = false
  function clearLesson() {
    run++
    replying.value = false
    choices.value = []
    lines.value = []
    waiting = null
    po.stop()
    busy = false
    told.value = ask.value = hintText.value = feedback.value = feedbackClass.value = ""
    setArrows([])
    setMarks([])
    availableMoves.value = []
  }
  // Everything said in the lesson stays on the screen (Henry, Dec 22: "all messages are
  // worthwhile"). told, feedback and ask hold what's current, for Say.
  const record = ref([])                 // { kind : the box, text, n : the question it belongs to }
  const nowAt = ref(0)                 // (n, for the screen)
  let saidBefore = []                  // how many there were when each question was asked, for Back
  function add(kind, text) {
    const last = record.value[record.value.length - 1]
    if (!text || (last && last.kind == kind && last.text == text)) return
    record.value.push({ kind, text, n })
    nowAt.value = n
    nextTick(showWhatIsNew)
  }
  // New text comes in at the bottom, and the text scrolls down to show it, but never so far
  // that the first new line leaves the top: the learner would only have to scroll back up to
  // start reading (Henry, Jan 2). What is new begins with the answer to what the learner last
  // did (a "Yes", a "No", a hint), or with the lesson's first line.
  function showWhatIsNew() {
    const area = document.getElementById("lesson-text")
    if (!area) return
    let first = 0
    for (let i = record.value.length - 1; i > 0; i--)
      if (record.value[i].kind.startsWith("le-feedback") || record.value[i].kind == "le-hint") { first = i; break }
    const bottom = area.scrollHeight - area.clientHeight
    const box = area.querySelector('[data-box="' + first + '"]')
    const fixed = area.querySelector(".le-top")
    let top = bottom
    if (box)
      top = area.scrollTop + box.getBoundingClientRect().top - area.getBoundingClientRect().top - (fixed ? fixed.offsetHeight : 0) - 2
    area.scrollTo({ top : Math.max(0, Math.min(bottom, top)), behavior : "smooth" })
    setTimeout(noteMoreBelow, 450)
  }
  // Keeping the top in view can leave the end of the text, and the question with it, below the
  // fold. A mark at the bottom says so, and a tap on it scrolls down a screenful.
  const moreBelow = ref(false)
  const moreWord = translatePhrase("More below")
  function noteMoreBelow() {
    const area = document.getElementById("lesson-text")
    moreBelow.value = !!area && area.scrollHeight - area.clientHeight - area.scrollTop > 8
  }
  function showTheRest() {
    const area = document.getElementById("lesson-text")
    if (area) area.scrollBy({ top : Math.max(60, area.clientHeight - 70), behavior : "smooth" })
  }
  // (paler: all before the last answer, and every question but the last)
  const isOld = (x) => x.n < nowAt.value - 1 || (x.kind == "le-ask" && x != record.value.findLast((y) => y.kind == "le-ask"))
  const lastAsk = (list) => list.findLastIndex((x) => x.kind == "le-ask")
  // what the speaker of Fun Text reads: what came after the last right answer, without bare moves ("Nf3")
  const newWords = computed(() => {
    if (mode.value == ALONE) return [told.value, feedback.value, hintText.value].filter(Boolean).join(" ")
    const list = (aside.value ? aside.value.said : record.value).filter((x) => !x.line), right = list.findLastIndex((x) => /^✓/.test(x.text))
    const texts = list.slice(right + 1).map((x) => x.text.replace(/^[✓✗] /, "")).filter((text) => !/^(\d+\.+ ?)?(O-O(-O)?|[KQRBN]?[a-h1-8]{0,2}x?[a-h][1-8](=[QRBN])?)[+#]?$/.test(text))
    return [aside.value && right < 0 && aside.value.line.ask, ...texts].filter(Boolean).join(" ")
  })
  const yourMove = ref("")             // whose move it is, over the question
  function explain(text) {
    told.value = text
    add("le-told", text)
  }
  let askAloud = ""                    // (the question as the voice says it)
  function question(text, aloud = text) {
    ask.value = text
    askAloud = aloud
    add("le-ask", text)
  }

  async function openLesson(i) {
    if (!book.lessons[i]) return
    clearLesson()
    at = i
    lesson = book.lessons[i]
    n = 0
    endsInMate = lesson.task != "quiz" && /#$/.test(lesson.steps[lesson.steps.length - 1].move)
    record.value = []
    saidBefore = []
    mode.value = GUIDED
    title.value = bookTitle.value
    heading.value = (lesson.example ? translatePhrase("Example") + " " + lesson.example + ": " : "") + lesson.name
    orientation.value = lesson.side == "w" ? "white" : "black"
    yourMove.value = translatePhrase(lesson.side == "w" ? "Your move: White" : "Your move: Black")
    if (showState.value != SHOW_LESSON) {
      showState.value = SHOW_LESSON
      emit("word-list", LESSON_WORDS)
      warmUpStockfish()                // (for playing on alone)
      nextTick(updateWidthHeights)
    }
    chess = new Chess(lesson.fen)
    po.showFen(lesson.fen)
    explain(lesson.intro)
    setToolbar()
    if (lesson.firstUci) {
      busy = true
      if (!await pause(1500)) return
      showMove(lesson.firstUci, true)
      if (!await pause(600)) return
      busy = false
    }
    askStep()
  }
  // a move on the board; theirs: said in the opponent's voice
  function showMove(uci, theirs = false) {
    const before = chess.fen()
    const m = chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined })
    animateFen.value = [before, chess.fen()]
    const mine = run
    setTimeout(() => { if (mine == run) po.showFen(chess.fen()) }, 250)
    if (theirs) sayAsOpponent(spoken(m) + ".")
    return m
  }
  const step = () => lesson.steps[n]
  const choices = ref([])              // the two answers of a question without a move
  let following = false                // another good move was played: now his, by the player
  const who = () => lesson.who || book.who || "Capablanca"
  const whoPlayed = (san) => lesson.who == "the book" ? phrase("The book plays Y.", { Y : san }) : phrase("X played Y.", { X : who(), Y : san })
  // ---- the moves so far, for the top: { text, line : in a side line, after : the position }
  const soFar = ref([])
  function writeMoves() {
    let list = chess ? chess.history({ verbose : true }) : []
    for (const a of lines.value) {     // (a side line leaves the moves around it where it begins)
      const from = list.findIndex((m) => m.before == a.line.fen)
      list = [...(from < 0 ? list : list.slice(0, from)), ...a.played]
    }
    soFar.value = list.map((m, i) => {
      const number = m.before.split(" ")[5]
      return { text : (m.color == "w" ? number + ". " : i == 0 || m.line != list[i - 1].line ? number + "... " : "") + m.san, line : !!m.line }
    })
    nextTick(() => { const e = document.getElementById("lesson-moves"); if (e) e.scrollTop = e.scrollHeight })
  }
  // the moves up to the next question, with their numbers
  function movesText(ucis) {
    const c = new Chess(chess.fen())
    return ucis.map((u, i) => {
      const number = c.moveNumber(), white = c.turn() == "w"
      const m = c.move({ from : u.slice(0, 2), to : u.slice(2, 4), promotion : u[4] || undefined })
      return (white ? number + ". " : i == 0 ? number + "... " : "") + m.san
    }).join(" ")
  }
  const LEAD_FEW = 4, LEAD_MS = 950, LEAD_FAST_MS = 280
  async function playLead() {
    const lead = step().leadUci, few = lead.length <= LEAD_FEW
    busy = true
    ask.value = ""
    if (step().leadSay) explain(step().leadSay)
    if (n > 0) add("le-moves", movesText(lead))        // (the first ones are at the top, just above)
    if (!await pause(few ? 300 : 900)) return false
    for (const uci of lead) {
      const theirs = chess.turn() != lesson.side
      if (few) {
        const m = showMove(uci, theirs)
        if (!theirs) tell(spoken(m) + ".")
      }
      else {
        chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined })
        po.showFen(chess.fen())
      }
      if (!await pause(few ? LEAD_MS : LEAD_FAST_MS)) return false
    }
    return true
  }
  async function askStep(led = false) {
    slowTries = hintsGiven = 0
    following = false
    hintText.value = ""
    if (step().leadUci && !led) {
      setToolbar()
      if (!await playLead()) return
    }
    if (step().fen) {                    // (a question about another position)
      chess = new Chess(step().fen)
      po.showFen(step().fen)
    }
    saidBefore[n] = record.value.length
    offer(step().lines, true)          // (above the question, which stays last: Henry, Dec 23)
    question(step().ask)
    if (step().choices) { choices.value = step().choices; busy = false }
    else { allowMoves(); if (aside.value) return }
    setToolbar()
  }
  function allowMoves() {
    busy = false
    availableMoves.value = buildAvailableMoves(chess.moves({ verbose : true }), false)
    openWaiting()
  }

  // ---- side lines
  // lines: the ones open, the innermost last: { line, k (its moves made), chess, said, stops, find }
  const lines = shallowRef([])
  const aside = computed(() => lines.value[lines.value.length - 1] || null)
  let waiting = null                   // asked for while the game was still moving
  function offer(list, first) {
    for (const line of list || [])
      if (!!line.first == first) record.value.push({ kind : "le-line", text : line.ask, line, n })
  }
  const settled = () => mode.value == FINISHED || (!busy && mode.value == GUIDED)
  function openWaiting() {
    const x = waiting
    waiting = null
    if (x) openLine(x)
  }
  function openLine(x) {
    if (mode.value == ALONE || (aside.value && !aside.value.still)) return
    if (!aside.value && !settled()) { waiting = x; return }
    run++                              // (nothing of the game is on its way: settled)
    x.seen = true
    setArrows([])
    setMarks([])
    availableMoves.value = []
    const a = reactive({ line : x.line, k : 0, said : [], played : [], stops : [], find : false, still : false, over : false })
    lineChess = new Chess(x.line.fen)
    lines.value = [...lines.value, a]
    po.showFen(x.line.fen)
    setToolbar()
    toTop()
    playLine(1500)
  }
  let lineChess = null                 // the innermost line's board
  function lineSay(kind, text) {
    const said = aside.value.said, last = said[said.length - 1]
    if (kind == "le-moves" && last && last.kind == kind) last.text += " " + text
    else said.push({ kind, text })
    toBottom()
  }
  const toBottom = () => nextTick(() => {
    const area = document.getElementById("lesson-text")
    if (area) area.scrollTo({ top : area.scrollHeight, behavior : "smooth" })
  })
  const toTop = () => nextTick(() => { const area = document.getElementById("lesson-text"); if (area) area.scrollTo({ top : 0 }) })
  // the moves up to the next remark, the next one to find, or the end
  async function playLine(wait) {
    const a = aside.value
    a.still = false
    setToolbar()
    for (;;) {
      const x = a.line.moves[a.k]
      if (!x) { if (!a.over) { a.over = true; lineSay("le-told", a.line.end) } break }
      if (x.ask) {
        if (!await pause(wait)) return
        a.find = true
        lineSay("le-ask", x.ask)
        availableMoves.value = buildAvailableMoves(lineChess.moves({ verbose : true }), false)
        break
      }
      if (!await pause(wait)) return
      lineMove(x)
      wait = 950
      // for new players a line plays on by itself, with time to read: stopping at "You win a pawn"
      // looked like the end, one move before the mate (Henry, Dec 24)
      if (x.say && !x.lines && about.beginner) { wait = Math.max(2000, x.say.length * 65); continue }
      if (x.say || x.lines) { if (!a.line.moves[a.k]) { if (!await pause(300)) return; continue } break }
    }
    stopHere()
  }
  function stopHere() {
    const a = aside.value
    a.still = true
    a.stops.push({ k : a.k, fen : lineChess.fen(), said : a.said.length, find : a.find, over : a.over })
    setToolbar()
  }
  function lineMove(x, shown = false) {
    const a = aside.value, before = lineChess.fen()
    const number = lineChess.moveNumber(), white = lineChess.turn() == "w"
    const m = lineChess.move({ from : x.uci.slice(0, 2), to : x.uci.slice(2, 4), promotion : x.uci[4] || undefined })
    a.played.push({ san : m.san, color : m.color, before : m.before, line : true })
    if (shown) po.showFen(lineChess.fen())
    else {
      animateFen.value = [before, lineChess.fen()]
      const mine = run
      setTimeout(() => { if (mine == run) po.showFen(lineChess.fen()) }, 250)
    }
    const last = a.said[a.said.length - 1]
    lineSay("le-moves", (white ? number + ". " : last && last.kind == "le-moves" ? "" : number + "... ") + m.san)
    if (x.say) lineSay("le-told", x.say)
    for (const line of x.lines || []) a.said.push({ kind : "le-line", text : line.ask, line })
    a.k++
    const theirs = m.color != lesson.side
    const words = spoken(m) + "."
    if (theirs) sayAsOpponent(words)
    else tell(words)
  }
  // the player's move in a line
  async function lineAnswer(chosen) {
    const a = aside.value, x = a.line.moves[a.k], uci = uciOf(chosen)
    const right = uci == x.uci, also = !right && ((x.good || []).includes(uci) || (/#$/.test(x.move) && /#$/.test(chosen.san)))
    availableMoves.value = []
    setArrows([])
    if (!right && !also) {
      lineSay("le-feedback le-bad", "✗ " + chosen.san + ". " + translatePhrase("Not that one. Try again."))
      tell(spoken(chosen) + ".")
      if (!await pause(700)) return
      po.showFen(lineChess.fen())
      availableMoves.value = buildAvailableMoves(lineChess.moves({ verbose : true }), false)
      return
    }
    a.find = false
    if (also) {
      lineSay("le-feedback le-good", "✓ " + chosen.san + ". " + phrase("That works too. Here it goes on with Y.", { Y : x.move }))
      tell(spoken(chosen) + ".")
      a.still = false
      setToolbar()
      if (!await pause(1300)) return
      po.showFen(lineChess.fen())
      if (!await pause(300)) return
    }
    lineMove(x, right)
    po.markSquare(x.uci.slice(2, 4), "green")
    if (x.lines) stopHere()            // (a line to look at from here: Next goes on)
    else playLine(1100)
  }
  function lineNext() {
    const a = aside.value
    if (!a || !a.still || a.find || a.over) return
    playLine(100)
  }
  function lineBack() {
    const a = aside.value
    if (!a || !a.still || a.stops.length < 2) return
    a.stops.pop()
    const to = a.stops[a.stops.length - 1]
    run++
    setArrows([])
    setMarks([])
    lineChess = new Chess(to.fen)
    Object.assign(a, { k : to.k, find : to.find, over : to.over, still : true })
    a.said.splice(to.said)
    a.played.splice(to.k)
    po.showFen(to.fen)
    availableMoves.value = to.find ? buildAvailableMoves(lineChess.moves({ verbose : true }), false) : []
    setToolbar()
  }
  function lineHint() {
    const a = aside.value, x = a.line.moves[a.k]
    if (!a.find) return
    const last = a.said[a.said.length - 1]
    const again = last.kind == "le-hint" || !x.hint
    if (again) po.flashArrows([arrow(moveFrom(lineChess.fen(), x.uci), "blue")], HIS_ARROW)
    lineSay("le-hint", again ? x.move : x.hint)
    if (again) tell(spoken(moveFrom(lineChess.fen(), x.uci)) + ".")
  }
  // back to the line around it, or to the game, where they were
  function closeLine() {
    if (!aside.value) return
    run++
    setArrows([])
    setMarks([])
    availableMoves.value = []
    lines.value = lines.value.slice(0, -1)
    const a = aside.value
    if (a) {
      const to = a.stops[a.stops.length - 1]
      lineChess = new Chess(to.fen)
      po.showFen(to.fen)
      if (a.find) availableMoves.value = buildAvailableMoves(lineChess.moves({ verbose : true }), false)
    }
    else {
      po.showFen(chess.fen())
      if (mode.value == GUIDED && !choices.value.length) allowMoves()
    }
    setToolbar()
    toBottom()
  }
  async function choose(i) {
    const s = step()
    if (busy || !choices.value.length) return
    busy = true
    choices.value = []
    ask.value = ""
    show(i == s.right, s.choices[s.right] + ".")
    explain(s.say)
    if (!await pause(2600)) return
    n++
    if (n < lesson.steps.length) { feedback.value = ""; askStep() }
    else finish()
  }
  function whyNot([, , why]) {
    const theirs = lesson.side == "w" ? "Black" : "White"
    return translatePhrase(why == "worse" ? "That gives too much away." : why == "slips" ? "That lets the win slip."
      : why == "stalemate" ? "That's stalemate: a draw."
      : why == "loses" ? (lesson.task == "hold" ? "Now " + theirs + " wins." : "Now " + theirs + " is winning.")
      : why == "takes" ? theirs + " takes it, and it's a draw." : "Now it's only a draw.")
  }

  function boardMove(i, said = false) {
    if (i == null || i < 0 || i >= availableMoves.value.length) return
    const chosen = availableMoves.value[i].chessJS
    if (mode.value == ALONE) { po.play(chosen, { said }); return }
    if (aside.value) { if (aside.value.find) lineAnswer(chosen); return }
    if (busy || mode.value != GUIDED) return
    answer(chosen, said)
  }
  async function answer(chosen, said) {
    const s = step(), uci = uciOf(chosen)
    busy = true
    availableMoves.value = []
    setArrows([])
    hintText.value = ""
    const others = (s.others || {})[chosen.san]
    if (uci == s.uci) {
      right(chosen, said)
      return
    }
    told.value = ""
    if (following) {
      if (!await pause(300)) return
      follow()
      return
    }
    const verdict = s.judged[uci] || ["slow"]
    if (verdict[0] == "good" || (verdict[0] == "slow" && slowTries > 0)) {
      const his = moveFrom(chess.fen(), s.uci)
      const text = translatePhrase(lesson.task == "play" ? "That can be played too." : verdict[0] == "good" ? "That works too." : lesson.task == "win" ? "That still wins." : "That still holds.")
      show(true, text + " " + whoPlayed(his.san), chosen)
      tell(spoken(chosen) + ".")
      if (!await pause(1800)) return
      following = true
      follow()
      return
    }
    if (verdict[0] == "slow") {
      slowTries++
      const text = others || translatePhrase(lesson.task == "play" ? "There is a better move. Try again." : lesson.task == "win" ? "That still wins, but there is a better one. Try again."
                                                   : "That still holds, but there is a better one. Try again.")
      show(null, text + (others ? " " + translatePhrase("Try again.") : ""), chosen)
      tell(spoken(chosen) + ".")
      if (!await pause(1200)) return
      po.showFen(chess.fen())
      allowMoves()
      return
    }
    // it spoils the result: the reply shows it, then everything goes back
    const before = chess.fen()
    const text = (others || whyNot(verdict)) + " " + translatePhrase("Try again.")
    if (said) showMove(uci)
    else { chess.move(chosen); po.showFen(chess.fen()) }
    po.markSquare(chosen.to, "red")
    show(false, text, chosen)
    tell(spoken(chosen) + ".")
    if (!await pause(900)) return
    if (verdict[1]) showMove(verdict[1], true)
    if (!await pause(2200)) return
    while (chess.fen() != before) chess.undo()
    po.showFen(before)
    setMarks([])
    allowMoves()
  }
  const HIS_ARROW = 2                  // his move stays up twice as long as a hint: two seconds (Henry, Dec 23)
  // the piece goes back, and the player makes his move (Henry, Dec 22)
  function follow() {
    const his = moveFrom(chess.fen(), step().uci)
    const text = lesson.who == "the book" ? translatePhrase("Let's follow the book's move") : phrase("Let's follow X's move", { X : who() })
    po.showFen(chess.fen())
    question(text + ".", text + ": " + spoken(his) + ".")
    tell(spoken(his) + ".")
    po.flashArrows([arrow(his, "blue")], HIS_ARROW)
    allowMoves()
  }
  // good: true, false, or null for neither; with the move it's about
  function show(good, text, move = null) {
    feedback.value = (good ? "✓ " : good === false ? "✗ " : "") + text
    feedbackClass.value = good ? "le-good" : good === false ? "le-bad" : ""
    add("le-feedback " + feedbackClass.value, (good ? "✓ " : good === false ? "✗ " : "") + (move ? move.san + ". " : "") + text)
  }
  // his move: on the board, why it's right, the reply, and the next question
  async function right(m, animate) {
    const s = step()
    if (animate) showMove(uciOf(m))
    else { chess.move(m); po.showFen(chess.fen()) }
    po.markSquare(m.to, "green")
    show(true, m.san)
    explain(s.say)
    offer(s.lines, false)
    ask.value = ""
    tell(spoken(m) + ".")
    if (s.replyUci) {
      hurried = replyShown = false
      replying.value = true
      if (!await pause(1300)) return
      showMove(s.replyUci, true)
      replyShown = true
      if (!await pause(hurried ? 300 : 700)) return
      replying.value = false
    }
    n++
    if (n < lesson.steps.length) {
      feedback.value = ""
      askStep()
    }
    else
      finish()
  }
  function finish() {
    mode.value = FINISHED
    busy = false
    markLessonDone(lesson.id)
    if (about.id == "first_steps" && book.chapters.flatMap((c) => c.sections.flatMap((x) => x.lessons)).every((id) => lessonsDone()[id])) markStep("lessons")      // (the tick in First Steps)
    question(lesson.end)
    // from the Guide: what comes next, and Go On opens it (Henry, Dec 30: like a book, you keep reading)
    const next = guidePage && whatsNext()
    if (next) {
      const name = next.isStep ? translatePhrase(next.name) : next.name
      add("le-told", next.newChapter ? translatePhrase("Next chapter: X. It begins with: Y").replace(/\bX\b/, translatePhrase(next.newChapter)).replace(/\bY\b/, name)
                                     : translatePhrase("Next: X").replace(/\bX\b/, name))
    }
    setToolbar()
    openWaiting()
  }
  const goOn = () => { const to = guidePage && openNext(); if (to) emit("where-next", to) }

  // Back: the question before, to answer again
  function back() {
    if (mode.value == ALONE) { po.goBack(); return }
    if (n == 0) return
    const to = n - 1
    clearLesson()
    mode.value = GUIDED
    chess = new Chess(lesson.fen)
    const play = (uci) => uci && chess.move({ from : uci.slice(0, 2), to : uci.slice(2, 4), promotion : uci[4] || undefined })
    play(lesson.firstUci)
    const lead = (s) => (s.leadUci || []).forEach(play)
    lesson.steps.slice(0, to).forEach((s) => { lead(s); play(s.uci); play(s.replyUci) })
    lead(lesson.steps[to])
    n = to
    record.value = record.value.slice(0, saidBefore[to])
    po.showFen(chess.fen())
    askStep(true)
  }
  // Hint: the idea, then the move
  function hint() {
    if (mode.value == ALONE) { po.hint(); return }
    if (busy || mode.value != GUIDED || !step().hint) return
    hintText.value = step().hint
    if (following || hintsGiven++ > 0) {
      const m = moveFrom(chess.fen(), step().uci)
      po.flashArrows([arrow(m, "blue")], HIS_ARROW)
      hintText.value = m.san
      tell(spoken(m) + ".")
    }
    add("le-hint", hintText.value)
  }

  // ---- without help: the lesson's position, or another like it
  function alone(fen, own) {
    clearLesson()
    mode.value = ALONE
    fromLesson = own
    told.value = translatePhrase(lesson.task == "play" ? "Play it on, against the computer." : lesson.task == "win" ? "Win it on your own." : "Hold the draw on your own.")
    po.begin(fen, lesson.side)
    po.showFen(fen)
    po.playersTurn()
    if (fen.split(" ")[1] != lesson.side) po.goToMove(0)      // (the computer moves first)
  }
  // (an opening is played on from where the lesson ends)
  function onYourOwn() {
    if (lesson.task == "quiz" || (lesson.task == "play" && endsInMate)) { openLesson(at); return }
    if (lesson.task == "play") {
      const end = new Chess(lesson.fen)
      if (lesson.first) end.move(lesson.first)
      lesson.steps.forEach((s) => { (s.lead || []).forEach((san) => end.move(san)); end.move(s.move); if (s.reply) end.move(s.reply) })
      alone(end.fen(), false)
      return
    }
    const c = new Chess(lesson.fen)
    if (lesson.first) c.move(lesson.first)
    alone(c.fen(), true)
  }
  // the kings and the winning pieces anywhere, White to move, nothing to be taken
  function anotherPosition() {
    const squares = [..."abcdefgh"].flatMap((f) => [..."12345678"].map((r) => f + r))
    for (let tries = 0; tries < 5000; tries++) {
      const c = new Chess()
      c.clear()
      const pick = () => squares[Math.floor(Math.random() * 64)]
      const spots = [pick(), pick(), ...[...lesson.practice].map(pick)]
      if (new Set(spots).size < spots.length) continue
      const dark = (sq) => (sq.charCodeAt(0) + Number(sq[1])) % 2
      if (lesson.practice == "BB" && dark(spots[2]) == dark(spots[3])) continue
      const near = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a[1] - b[1])) <= 1
      if (spots.slice(1).some((s) => near(spots[0], s))) continue       // (the lone king next to nothing)
      c.put({ type : "k", color : "b" }, spots[0])
      c.put({ type : "k", color : "w" }, spots[1])
      ;[...lesson.practice].forEach((p, i) => c.put({ type : p.toLowerCase(), color : "w" }, spots[2 + i]))
      const board = c.fen().split(" ")[0]
      try {
        const black = new Chess(board + " b - - 0 1")
        if (black.isCheck() || black.isGameOver()) continue
        return new Chess(board + " w - - 0 1").fen()
      }
      catch (error) { continue }
    }
    return lesson.fen
  }
  const hasRealGames = () => !lesson.practice && combosHere.value.includes(lesson.combo)
  function realGames() {
    if (!hasRealGames()) return
    askedCombo.key = lesson.combo
    openedFrom("/endgames", about.where)
    emit("where-next", "/endgames")
  }
  function aloneChanged() {
    if (mode.value != ALONE) return
    setToolbar()
    if (po.phase.value != po.OVER) return
    const count = Math.ceil(cursor.value / 2)
    const c = new Chess(po.fen())
    // (over without a mate: a draw, by repetition too, which the position alone doesn't show;
    // or the opponent couldn't move, and playOn.js says so)
    const drawn = !c.isCheckmate() && (c.isGameOver() || c.turn() != lesson.side || feedback.value != "") && feedbackClass.value != "le-bad"
    told.value = c.isCheckmate()
      ? (c.turn() == lesson.side ? "" : phrase("In Y moves.", { Y : count }) + (fromLesson && lesson.practice ? " " + phrase("X took Y.", { X : who(), Y : lesson.steps.length }) : ""))
      : !drawn || lesson.task == "play" ? "" : translatePhrase(lesson.task == "hold" ? "You held it." : "It got away. Try again.")
  }

  // ---- the buttons
  const toolbarElements = ref([])
  const toolbarTrigger = ref(0)
  const T_BACK = 1, T_HINT = 2, T_SCORES = 4, T_OWN = 5, T_NEW = 6, T_REAL = 7, T_EXPLAIN = 8, T_GAME = 9, T_NEXT = 10, T_ADD = 11, T_GO_ON = 12
  function setToolbar() {
    if (!lesson) return
    const playing = po.phase.value == po.PLAYING
    if (aside.value) {
      const a = aside.value
      const list = [[T_GAME, lines.value.length > 1 ? "Back to the Line" : "Back to Game", false], [T_BACK, "Back", !a.still || a.stops.length < 2],
                    [T_NEXT, "Next", !a.still || a.find || a.over], [T_HINT, "Hint", !a.find]]
      toolbarElements.value = list.map(([index, label, disabled]) => ({ index, label : translatePhrase(label), disabled }))
      toolbarTrigger.value++
      return
    }
    const buttons = {
      [T_BACK] : ["Back", mode.value == ALONE ? !po.canGoBack() : n == 0],
      [T_HINT] : ["Hint", mode.value == ALONE ? !playing : !lesson.steps[0].hint],
      [T_SCORES] : [scoresShown.value ? "Hide Scores" : "Show Scores", !playing && !scoresShown.value],
      [T_OWN] : [mode.value == ALONE || lesson.task == "quiz" || (lesson.task == "play" && endsInMate) ? "Again" : lesson.task == "play" ? "Play On" : "Try It Yourself", false],
      [T_NEW] : ["Try Similar", false],
      [T_REAL] : ["Real Games", false],
      [T_EXPLAIN] : ["Explain", false],
      [T_ADD] : [about.repertoire && isInDrill(lesson) ? "Daily Drill" : "Add to Repertoire", false],
      [T_GO_ON] : ["Go On", false]
    }
    const more = about.repertoire ? [T_ADD] : lesson.practice ? [T_NEW] : hasRealGames() ? [T_REAL] : []
    const list = mode.value == GUIDED ? [T_BACK, T_HINT, T_EXPLAIN]
               : mode.value == FINISHED ? [T_OWN, ...more, T_EXPLAIN, ...(guidePage && whatsNext() ? [T_GO_ON] : [])]
               : [...(lesson.practice ? [T_NEW] : [T_OWN]), T_BACK, T_HINT, T_SCORES]
    toolbarElements.value = list.map((i) => ({ index : i, label : translatePhrase(buttons[i][0]), disabled : buttons[i][1] }))
    toolbarTrigger.value++
  }
  function toolbarClick(i) {
    if (i == T_GAME) closeLine()
    else if (i == T_NEXT) lineNext()
    else if (aside.value) { if (i == T_BACK) lineBack(); else if (i == T_HINT) lineHint() }
    else if (i == T_BACK) back()
    else if (i == T_HINT) hint()
    else if (i == T_SCORES) po.showScores(!scoresShown.value)
    else if (i == T_OWN) onYourOwn()
    else if (i == T_NEW) alone(anotherPosition(), false)
    else if (i == T_REAL) realGames()
    else if (i == T_ADD) addOrDrill()
    else if (i == T_GO_ON) goOn()
    else if (i == T_EXPLAIN) explainTourInitialize()
  }
  // an opening, at the end of its lesson: into the repertoires, and then on to the drill
  function addOrDrill() {
    if (isInDrill(lesson)) {
      openedFrom("/repertoiredrill", about.where)
      emit("where-next", "/repertoiredrill")
      return
    }
    addOpening(lesson)
    show(true, translatePhrase("Added. You'll practice it in the Daily Drill."))
    setToolbar()
  }
  // Say: what's on the screen, out loud: the explanation, or what was wrong, then the question
  function sayScreen() {
    if (aside.value) { tell(aside.value.said.slice(-2).map((x) => x.text).join(" ")); return }
    const wrong = feedbackClass.value == "le-good" ? "" : feedback.value.replace("✗ ", "")
    tell([told.value, wrong, ask.value && askAloud].filter(Boolean).join(" "))
  }

  // ---- what was said
  function lessonWords(words) {
    const c = words.indexOf("command")
    const said = c >= 0 ? words.slice(c + 1) : words
    const has = (w) => said.includes(w)
    if (c >= 0) {
      if (has("explain")) { explainTourInitialize(); return }
      if (has("done")) { showList(); return }
      if (has("mute")) { setMuted(true); return }
      if (has("listen")) { setMuted(false); return }
      // "command what if": the newest one not opened yet, or the newest
      if (has("what") || has("if")) {
        const list = (aside.value ? aside.value.said : record.value).filter((x) => x.line)
        const x = list.findLast((y) => !y.seen) || list[list.length - 1]
        if (x) openLine(x)
        return
      }
      if (aside.value) {
        if (has("game")) { while (aside.value) closeLine(); return }
        if (has("next")) { lineNext(); return }
        if (has("back")) { lineBack(); return }
        if (has("hint")) { lineHint(); return }
      }
      if (has("next") && mode.value == FINISHED && guidePage) { goOn(); return }      // (the Guide: its next part)
      if (has("hint")) { hint(); return }
      if (has("say") || has("repeat")) { sayScreen(); return }
      if (has("read")) {
        const fen = aside.value ? lineChess.fen() : mode.value == ALONE ? po.fen() : chess.fen()
        tell(positionWords(fenToPosition(fen), fileWords))
        return
      }
      if (has("scores") && mode.value == ALONE) { po.showScores(!has("hide")); return }
      if (has("similar") || has("new") || has("position")) { if (mode.value != GUIDED && lesson.practice) alone(anotherPosition(), false); return }
      if (aside.value) return
      if (has("try") || has("own") || has("again") || has("play")) { if (mode.value != GUIDED) onYourOwn(); return }
      if (about.repertoire && mode.value == FINISHED && (has("add") || (has("drill") && isInDrill(lesson)))) { addOrDrill(); return }
      if (has("real") || has("games")) { if (mode.value != GUIDED) realGames(); return }
      if (has("back")) { back(); return }
    }
    if (choices.value.length) {
      const i = choices.value.findIndex((x) => said.some((w) => w.replace(/s$/, "") == x.toLowerCase().replace(/s$/, "")))
      if (i >= 0) choose(i)
      return
    }
    if (!availableMoves.value.length) return
    const result = parseGameWordsSaid(words.join(" "), true, false, availableMoves, "no")
    if (result[0] == "play") boardMove(result[1], true)
    else if (result[0] == "ambiguous") {
      if (mode.value == ALONE) feedback.value = result[1]
      else if (aside.value) lineSay("le-feedback", result[1])
      else show(null, result[1])
    }
  }
  function listWords(words) {
    const c = words.indexOf("command")
    if (c < 0) return
    const said = words.slice(c + 1)
    const has = (w) => said.includes(w)
    const number = numberFromWords(said)
    if (has("scroll")) scrollElement("lesson-list", has("up") ? "up" : "down")
    else if (has("explain")) explainTourInitialize()
    else if (has("done")) topline("done")
    else if (has("mute")) setMuted(true)
    else if (has("listen")) setMuted(false)
    else if (number < 1) return
    else if (has("chapter") || has("lecture")) {
      const chapter = book.chapters.find((x) => x.no <= number && number <= (x.to || x.no))      // to: "Lectures 7 and 8" are one
      if (chapter && chapter.sections.length) toggle("c" + chapter.no)
    }
    else if (has("section")) sectionSaid(number)
    else openLesson(book.lessons.findIndex((l) => l.example == number))       // "command example seven"
  }
  watch(() => props.wordsSaidTrigger, () => {
    const text = props.wordsSaid
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    const words = text.toLowerCase().split(" ").filter((w) => w != "")
    if (showState.value == SHOW_LIST) listWords(words)
    else lessonWords(words)
  })

  function topline(what) {
    if (what == "microphone") setMuted(!microphoneIsMuted.value)
    else if (what == "done" && showState.value == SHOW_LIST) emit("where-next", guideReturn() || menuToReturnTo(about.where, about.beginner && !about.own ? "/firststepsmenu" : "/learnmenu"))      // (the Guide: back from a lesson's practice)
    else if (what == "done") showList()
  }
  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  // ---- explanation page
  const explainTourWordsSpoken = ref("")
  const explainTourWordsSpokenTrigger = ref(0)
  const explainTourScreen = about.help
  let explainReturnTo = SHOW_LIST
  function explainTourInitialize() {
    explainReturnTo = showState.value
    showState.value = SHOW_EXPLAINTOUR
    emit("word-list", connectionStore.getExplainTourWords)
  }
  function explainTourToolbarClick(what) {
    if (what == "mute") setMuted(true)
    else if (what == "listen") setMuted(false)
    else if (what == "done") {
      showState.value = explainReturnTo
      emit("word-list", explainReturnTo == SHOW_LIST ? LIST_WORDS : LESSON_WORDS)
      nextTick(updateWidthHeights)
    }
  }

  // ---- layout, as Puzzles: the board, and the text beside it (landscape) or below it (portrait)
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  const styleBoard = ref({ position : "absolute", top : "0px", left : "0px", width : "0px", height : "0px" })
  const styleTextArea = ref({ position : "absolute", "overflow-y" : "auto", top : "0px", left : "0px",
                              width : "0px", height : "0px", "font-size" : "16px", "text-align" : "center" })
  const BELOW_BOARD = 150
  function updateWidthHeights() {
    const space = availableWidthHeight()
    styleToolbar.value = buildStyleToolbar(space)
    styleTopline.value = buildStyleTopline(space)
    styleMiddle.value = buildStyleMiddle(space)
    const portrait = isScreenPortraitOrientation(space)
    const boardSpace = portrait
      ? { width : space.width, height : space.height - space.topIndent - 56 - roomUnderBoard(BELOW_BOARD, space.height - space.topIndent - 56), isPortrait : true }
      : { width : space.width * 0.55, height : space.height - space.topIndent - 56, isPortrait : false }
    const rect = calculateChessBoardRect(boardSpace, 1.0)
    boardSize.value = rect.height
    const left = rect.x + space.leftRightIndent
    styleBoard.value = { ...styleBoard.value, top : rect.y + "px", left : left + "px", width : rect.width + "px", height : rect.height + "px" }
    styleTextArea.value = portrait
      ? { ...styleTextArea.value, top : (rect.y + rect.height + 8) + "px", left : space.leftRightIndent + "px",
          width : (space.width - space.leftRightIndent * 2) + "px", height : (space.height - rect.y - rect.height - 8 - 56) + "px" }
      : { ...styleTextArea.value, top : "0px", left : (left + rect.width + space.leftRightIndent) + "px",
          width : (space.width - left - rect.width - space.leftRightIndent * 2) + "px", height : (space.height - 56) + "px" }
  }
  watch([boardFen, lines], writeMoves)
  watch(() => windowSizeStore.getWindowSize, () => updateWidthHeights())

  // (the list shows when the book and its translation have come)
  about.load().then(async ({ default : english }) => {
    book = await translatedBook(english, about.id, languageInUse).catch(() => english)
    bookTitle.value = book.title
    bookBy.value = book.by
    if (book.chapters.length == 1) open.add("c" + book.chapters[0].no)       // (Fun Text has only the first)
    const asked = book.lessons.findIndex((l) => l.id == askedLesson)
    if (asked >= 0) openLesson(asked)
    else if (showState.value == SHOW_LIST) buildTree()
  })
  onBeforeUnmount(clearLesson)
  onMounted(() => matchLessonsWithLog().then((more) => { if (more) buildTree() }))
  onMounted(() => nextTick(async () => {
    po.showFen(boardFen.value)
    try { combosHere.value = (await endgameCombos([])).map((c) => c.key) } catch (error) {}
    if (showState.value == SHOW_LESSON) setToolbar()
  }))
  doStartupCheck(false, () => updateWidthHeights())
</script>

<style scoped>
.le-by { font-style: italic; font-size: 15px; opacity: 0.85; }
.le-row { white-space: normal; font-size: 17px; }
.le-level0 .le-row { font-size: 18px; font-weight: 700; }
.le-level1 { --padding-start: 34px; }
.le-level1 .le-row { font-weight: 600; }
.le-level2 { --padding-start: 68px; }
.le-arrow { display: inline-block; width: 18px; opacity: 0.7; }
.le-count { font-weight: 400; opacity: 0.75; }
.le-choices { display: flex; justify-content: center; gap: 14px; margin: 16px 8px; }
.le-heading { font-weight: 600; font-size: 17px; margin: 6px 0; opacity: 0.9; }
.le-more { position: sticky; bottom: 0; z-index: 3; display: block; width: 100%; margin: 0; padding: 3px 0 4px; border: 0; border-top: 1px solid rgba(128, 128, 128, 0.35);
  background: var(--ion-background-color, #fff); color: var(--ion-color-primary, #3880ff); font-size: 14px; font-weight: 600; text-align: center; }
.le-top { display: flow-root; position: sticky; top: 0; z-index: 3; padding-bottom: 6px; background: var(--ion-background-color, #fff); border-bottom: 1px solid rgba(128, 128, 128, 0.35); }
#lesson-moves { max-height: 96px; overflow-y: auto; margin: 0 12px; font-size: 16px; line-height: 24px; text-align: left; }
@media (max-width: 600px) { #lesson-moves { max-height: 44px; font-size: 15px; line-height: 22px; } }
#lesson-moves span { white-space: nowrap; }
.le-m-last { font-weight: 700; }
.le-m-line { color: #7a45b8; }
.text-dark .le-m-line { color: #d3b8f5; }
/* a shaded box for each kind of text: the explanation, how the move was, the question, a hint */
.le-told, .le-feedback, .le-ask, .le-hint { margin: 10px 6px; padding: 11px 14px; border-radius: 10px; border-left: 4px solid transparent;
                                            text-align: left; line-height: 1.45; }
.le-told { font-size: 18px; background: rgba(128, 128, 128, 0.14); border-left-color: rgba(128, 128, 128, 0.5); }
.le-feedback { font-size: 17px; font-weight: 600; background: rgba(128, 128, 128, 0.14); }
.le-ask { font-size: 19px; font-weight: 600; background: rgba(var(--ion-color-primary-rgb), 0.16); border-left-color: var(--ion-color-primary); }
.le-hint { font-size: 17px; background: rgba(240, 180, 30, 0.18); border-left-color: #e0a512; }
.le-good { color: #2fb14f; }
.le-feedback.le-good { background: rgba(47, 177, 79, 0.14); border-left-color: #2fb14f; }
.le-feedback.le-bad { background: rgba(224, 82, 82, 0.14); border-left-color: #e05252; }
.le-bad { color: #e05252; }
.le-old { opacity: 0.6; }
.le-whatif { display: block; width: fit-content; margin: 4px 10px 10px 22px; text-transform: none; font-size: 15px; white-space: normal; letter-spacing: 0;
             --color: #7a45b8; --border-color: #9a6fd0; --border-style: dashed; --border-radius: 10px; --padding-top: 8px; --padding-bottom: 8px; min-height: 40px; }
.le-whatif small, .le-aside-title small { display: inline-block; margin-right: 6px; padding: 2px 7px; border-radius: 6px; background: #7a45b8; color: #fff; font-size: 12px; font-weight: 600; }
.le-tomove { font-size: 14px; font-weight: 600; opacity: 0.85; margin-bottom: 3px; }
.le-aside { margin: 6px 4px; padding: 6px 4px 10px; border-radius: 12px; border: 2px dashed #9a6fd0; background: rgba(140, 90, 200, 0.12); }
.le-aside-title { font-size: 18px; font-weight: 700; margin: 6px 12px; }
.le-ours { display: block; font-size: 14px; font-weight: 400; font-style: italic; opacity: 0.8; }
.le-aside .le-moves { font-size: 18px; font-weight: 600; opacity: 1; }
.le-moves { margin: 10px 20px; font-size: 16px; line-height: 1.45; text-align: left; opacity: 0.8; }
/* on black the same shading nearly disappears, so it is solid and stronger */
.text-dark .le-whatif { --color: #d3b8f5; --border-color: #b08be0; }
.text-dark .le-aside { background: #2a1f3d; border-color: #b08be0; }
.text-dark .le-told { background: #34373d; border-left-color: #9aa0aa; }
.text-dark .le-feedback { background: #34373d; }
.text-dark .le-ask { background: #1d3f7d; border-left-color: #6ea0ff; }
.text-dark .le-hint { background: #5c4408; border-left-color: #f0b41e; }
.text-dark .le-feedback.le-good { color: #a5f0b6; background: #17502a; border-left-color: #3fcf66; }
.text-dark .le-feedback.le-bad { color: #ffc4c4; background: #6a2020; border-left-color: #ff6b6b; }
</style>
