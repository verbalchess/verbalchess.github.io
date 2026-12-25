<template>
  <div class="kd-screen kd-playing">
    <KidsWater />
    <div class="kd-top">
      <button class="kd-back" aria-label="Back" @click="emit('back')"><KidsIcon name="back" /></button>
      <h1>The Big Game</h1>
      <div v-if="end == 'won'" class="kd-stars"><KidsIcon name="star" :size="30" /><KidsIcon name="star" :size="40" /><KidsIcon name="star" :size="30" /></div>
      <button v-else-if="played > 1 && !end" class="kd-new" @click="again">{{ sure ? "Sure?" : "New" }}</button>
    </div>
    <KidsBubble :say="say"><KidsFigure :name="him.kind" :width="98" /></KidsBubble>
    <KidsBoard :cells="cells" :mover="mover" :shake="shake" :shout="shout" @tap="tap" />
    <div v-if="!end" class="kd-under-board kd-two">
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
  import { ref, computed } from 'vue'
  import { Chess } from 'chess.js'
  import KidsBoard from './KidsBoard.vue'
  import KidsBubble from './KidsBubble.vue'
  import KidsFigure from './KidsFigure.vue'
  import KidsIcon from './KidsIcon.vue'
  import KidsWater from './KidsWater.vue'
  import { START, PLAYERS, NO_WAY, choose, goodMove } from '@/kids/bigGame.js'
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
    say.value = why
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
    if (end.value || chess.turn() != "w" || move.value) return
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
    else say.value = NO_WAY[piece]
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
      else say.value = chess.inCheck() ? "CHECK! Quick, save your king!" : m.promotion ? "Look! My pawn is a queen now." : m.captured ? him.munch : any(him.move)
      if (white) later(m.captured || chess.inCheck() ? 1500 : 1100, () => slide(choose(chess, props.rival)), "his")
    }
    save()
  }
  function oops() {
    if (!played.value) { say.value = "Nothing to take back yet!"; return }
    stop()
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
      const m = goodMove(chess)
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
