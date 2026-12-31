<template>
  <div class="kd-screen kd-playing">
    <KidsWater />
    <div class="kd-top">
      <button class="kd-back" aria-label="Back" @click="emit('back')"><KidsIcon name="back" /></button>
      <h1>The Big Game</h1>
      <div v-if="end == 'won'" class="kd-stars"><KidsIcon name="star" :size="30" /><KidsIcon name="star" :size="40" /><KidsIcon name="star" :size="30" /></div>
      <button v-else-if="played > 1 && !end" class="kd-new" @click="again">{{ sure ? "Sure?" : "New" }}</button>
    </div>
    <!-- the animal he plays against, or Hop, who coaches (and is read out by himself) -->
    <KidsBubble :say="say"><KidsFigure :name="who" :width="98" /></KidsBubble>
    <KidsBoard :cells="cells" :mover="mover" :shake="shake" :shout="shout" @tap="tap" />
    <!-- he left a piece that can be taken for nothing: back, or play on -->
    <div v-if="loose" class="kd-under-board kd-two">
      <button class="kd-go" data-coach="back" @click="takeBack">Take it back</button>
      <button class="kd-plain" data-coach="keep" @click="keep">Keep it</button>
    </div>
    <div v-else-if="!end" class="kd-under-board kd-two">
      <button class="kd-plain" @click="showWay"><KidsIcon name="bulb" :size="36" />Show me</button>
      <button class="kd-plain" @click="oops"><KidsIcon name="undo" />Oops!</button>
    </div>
    <div v-else class="kd-under-board kd-two">
      <button class="kd-go" @click="start">Again!</button>
      <button v-if="end == 'won'" class="kd-plain" @click="emit('back')">Somebody else</button>
      <button v-else class="kd-plain" @click="oops"><KidsIcon name="undo" />Oops!</button>
    </div>
  </div>
</template>

<script setup>
  // The Big Game of Fun Screen: a whole game of chess (kids/bigGame.js). The child is White. A game
  // that's left goes on the next time.
  import { ref, computed, watch } from 'vue'
  import { Chess } from 'chess.js'
  import KidsBoard from './KidsBoard.vue'
  import KidsBubble from './KidsBubble.vue'
  import KidsFigure from './KidsFigure.vue'
  import KidsIcon from './KidsIcon.vue'
  import KidsWater from './KidsWater.vue'
  import { START, PLAYERS, choose, goodMove, freeToTake, leftLoose, whyNot } from '@/kids/bigGame.js'
  import { readAloud } from '@/kids/readAloud.js'
  import { WORDS } from '@/kids/stories.js'
  import { savedGame, saveGame } from '@/kids/progress.js'
  import { ORDER, isDark, colour, HINT, smooth, between, useMotion } from '@/kids/board.js'
  import { reach } from '@/composables/firstSteps.js'

  const props = defineProps({ rival : { type : Number, required : true } })
  const emit = defineEmits(['back', 'done'])
  const him = PLAYERS[props.rival]
  const { run, later, stop } = useMotion()
  const any = (list) => list[Math.floor(Math.random() * list.length)]

  const chess = new Chess(START)
  const men = ref({}), mine = ref([]), played = ref(0)      // the pieces { e2 : "wp" }, White's moves, how many moves so far
  const from = ref(""), move = ref(null), t = ref(1), last = ref([]), end = ref(""), checked = ref("")
  const say = ref(him.hi), shout = ref(""), shown = ref([]), bonk = ref(1), sure = ref(false)

  // ---- Hop, the coach (Henry, Dec 30: as an older brother or sister teaches, at the board).
  // What the animal says is his to say; what Hop says is said aloud by itself, since a child
  // of six can't read it: why a move can't be made, a piece left to be taken, one left for
  // him, check. One remark a move.
  const who = ref(him.kind)                      // whose picture is by the words
  const loose = ref(null)                        // the take he has left open: { from, to, captured }
  let unlocked = false                           // (an iPhone speaks later only if it has spoken within a tap)
  function hop(text) {
    who.value = "hop"
    say.value = text
    readAloud(text)
  }
  watch(say, () => { if (say.value != lastHop) who.value = him.kind })
  let lastHop = ""
  const coach = (text) => { lastHop = text; hop(text) }

  // the board as chess.js has it
  function look() {
    men.value = Object.fromEntries(chess.board().flat().filter(Boolean).map((p) => [p.square, p.color + p.type]))
    mine.value = chess.turn() == "w" && !chess.isGameOver() ? chess.moves({ verbose : true }).filter((m) => !m.promotion || m.promotion == "q") : []
    played.value = chess.history().length
    checked.value = chess.inCheck() ? Object.keys(men.value).find((s) => men.value[s] == chess.turn() + "k") : ""
    from.value = ""
    shown.value = []
    move.value = null
    t.value = bonk.value = 1
    sure.value = false
  }
  const save = () => saveGame(him.kind, end.value ? [] : chess.history())
  function start() {
    stop()
    chess.load(START)
    last.value = []
    shout.value = end.value = ""
    loose.value = null
    say.value = him.hi
    look()
    save()
  }
  function again() {
    if (sure.value) start()
    else {
      sure.value = true
      say.value = "Start a new game? Tap again."
      later(4000, () => sure.value = false, "sure")
    }
  }
  function shouting(word, ms) {
    shout.value = word
    if (word) later(ms, () => shout.value = "", "shout")
  }
  function refuse(why, word = "") {
    coach(why)
    if (!word) return
    shouting(word, 900)
    run(420, (x) => bonk.value = x, () => bonk.value = 1)
  }

  // where a piece could go if the king didn't matter
  function ways(square) {
    const of = (color) => Object.keys(men.value).filter((s) => men.value[s][0] == color)
    return reach(men.value[square][1], square, of("w"), of("b"))
  }
  function tap(square) {
    if (!unlocked) { unlocked = true; readAloud(" ") }
    if (end.value || chess.turn() != "w" || move.value || loose.value) return
    const go = mine.value.find((m) => m.from == from.value && m.to == square), man = men.value[square]
    if (go) { slide(go); return }
    if (man?.[0] == "w") {
      const was = from.value
      from.value = ""
      shown.value = []
      if (square == was) { say.value = "Pick a piece."; return }
      if (mine.value.some((m) => m.from == square)) {
        from.value = square
        shout.value = ""
        say.value = "Your " + WORDS[man[1]] + "! Tap a dot."
      }
      else if (checked.value) refuse("CHECK! Save your king first!", "EEK!")
      else if (ways(square).length) refuse("Stay! That " + WORDS[man[1]] + " is guarding your king.", "EEK!")
      else refuse("Oof! That " + WORDS[man[1]] + " is stuck.", "BONK!")
      return
    }
    if (!from.value) { say.value = "Tap one of your white pieces."; return }
    // it moves that way, but then the king could be taken
    const piece = men.value[from.value][1]
    if (ways(from.value).includes(square))
      refuse(piece == "k" ? "Not there! He'd get your king!" : checked.value ? "CHECK! Save your king first!" : "Then he could get your king!", "EEK!")
    else coach(whyNot(piece, from.value, square, men.value, reach(piece, from.value, [from.value], [])))
  }
  function slide(m) {
    from.value = ""
    shown.value = []
    shout.value = ""
    move.value = m
    t.value = 0
    run(460, (x) => t.value = x, () => landed(m))
  }
  function landed(m) {
    const white = m.color == "w"
    chess.move({ from : m.from, to : m.to, promotion : m.promotion })
    look()
    last.value = [m.from, m.to]
    if (chess.isCheckmate()) {
      end.value = white ? "won" : "lost"
      say.value = white ? him.lose : him.win
      shouting(white ? "GOTCHA!" : "", 1900)
      if (white) emit('done', "big_" + him.kind)
    }
    else if (chess.isGameOver()) {
      end.value = "tie"
      say.value = !chess.isStalemate() ? "It's a tie! Nobody can win now." : white ? "He's stuck! He can't move at all. It's a tie!" : "You're stuck! You can't move at all. It's a tie!"
      shouting("TIE!", 1900)
    }
    else {
      shouting(chess.inCheck() ? "CHECK!" : m.promotion ? "TA-DA!" : m.captured ? "MUNCH!" : "", 1000)
      const castled = m.san.startsWith("O-O")
      if (white) say.value = chess.inCheck() ? "Eek! My king has to run!" : m.promotion ? "Uh-oh! A brand new queen!" : castled ? "Zip! Two pieces in one move!" : m.captured ? him.ouch : any(him.think)
      else say.value = chess.inCheck() ? "" : m.promotion ? "Look! My pawn is a queen now." : m.captured ? him.munch : any(him.move)
      if (white) {
        // a piece of his can now be taken for nothing: say so first, and let him take it back
        const take = chess.inCheck() ? null : leftLoose(chess, m)
        if (take) later(700, () => warn(take), "his")
        else later(m.captured || chess.inCheck() ? 1500 : 1100, () => slide(choose(chess, props.rival)), "his")
      }
      // his turn again: check comes first; or something was left for him to take
      else if (chess.inCheck()) coach("CHECK! Quick, save your king!")
      else if (freeToTake(chess).length) later(1300, () => { if (chess.turn() == "w" && !move.value && !end.value) coach("Psst! " + him.name + " left you a snack. Can you find it?") }, "gift")
    }
    save()
  }
  function warn(take) {
    loose.value = take
    shown.value = [take.to, take.from]
    coach("Careful! " + him.name + " can take your " + WORDS[take.captured] + " for free. Take it back?")
  }
  function takeBack() {
    stop()
    loose.value = null
    chess.undo()
    last.value = []
    look()
    save()
    coach("Good! Try another move.")
  }
  function keep() {
    loose.value = null
    shown.value = []
    say.value = any(him.think)
    later(900, () => slide(choose(chess, props.rival)), "his")
  }
  function oops() {
    if (!played.value) { say.value = "Nothing to take back yet!"; return }
    stop()
    loose.value = null
    chess.undo()
    if (chess.turn() == "b") chess.undo()
    last.value = []
    shout.value = end.value = ""
    look()
    save()
    say.value = checked.value ? "Okay! CHECK! Save your king." : "Oops! Okay, try again."
  }
  function showWay() {
    if (chess.turn() != "w" || move.value || end.value) return
    say.value = "Hmm... let me look."
    later(40, () => {
      if (chess.turn() != "w" || move.value || end.value) return
      const m = chess.inCheck() ? goodMove(chess) : freeToTake(chess)[0] || goodMove(chess)      // (the snack Hop spoke of, if there is one)
      from.value = m.from
      shown.value = [m.from, m.to]
      say.value = m.san.endsWith("#") ? "Psst! You can catch the king NOW!" : m.captured ? "Psst! There is a snack!" : "Psst! Try this one."
    }, "hint")
  }

  const cells = computed(() => {
    const can = mine.value.filter((m) => m.from == from.value).map((m) => m.to)
    return ORDER.map((square) => {
      const man = move.value?.from == square ? "" : men.value[square] || "", open = can.includes(square)
      return { square, piece : man, dot : open && !man,
               bg : square == checked.value ? (isDark(square) ? "#e8705c" : "#ffb3a3") : last.value.includes(square) ? (isDark(square) ? "#d9b93c" : "#fbe58f") : colour(square),
               ring : shown.value.includes(square) || open && man ? HINT : square == from.value ? "#ffd23f" : "",
               label : square + (man ? (man[0] == "w" ? ", your " : ", black ") + WORDS[man[1]] : "") + (square == checked.value ? ", in check" : "") + (open ? ", you can go here" : "") }
    })
  })
  const mover = computed(() => {
    if (!move.value) return null
    const [x, y] = between(move.value.from, move.value.to, smooth(t.value))
    return { piece : men.value[move.value.from], x, y : y - (move.value.piece == "n" ? 46 : 12) * Math.sin(Math.PI * t.value) }
  })
  const shake = computed(() => bonk.value < 1 ? `translateX(${(6 * Math.sin(bonk.value * 22) * (1 - bonk.value)).toFixed(1)}px)` : "none")

  // the game that was left, if there is one
  const before = savedGame(him.kind)
  try { for (const san of before) chess.move(san) } catch (e) { chess.load(START) }
  look()
  if (played.value) say.value = checked.value ? "You're back! CHECK! Save your king." : "You're back! We were playing. Your turn!"
  if (chess.turn() == "b") later(900, () => slide(choose(chess, props.rival)), "his")
</script>
