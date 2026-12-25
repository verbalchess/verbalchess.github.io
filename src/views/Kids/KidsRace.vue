<template>
  <div class="kd-screen">
    <KidsWater />
    <div class="kd-top">
      <button class="kd-back" aria-label="Back" @click="emit('back')"><KidsIcon name="back" /></button>
      <h1 class="kd-big">The Pawn Game</h1>
    </div>
    <KidsBubble :say="say"><KidsFigure :name="him.kind" :width="98" /></KidsBubble>
    <KidsBoard :cells="cells" :mover="mover" :shake="shake" :shout="shout" @tap="(s) => tap(number(s))" />
    <div v-if="!end" class="kd-under-board kd-two">
      <button class="kd-plain" @click="showWay"><KidsIcon name="bulb" :size="36" />Show me</button>
      <button class="kd-plain" @click="oops"><KidsIcon name="undo" />Oops!</button>
    </div>
    <div v-else class="kd-under-board">
      <div v-if="end == 'won'" class="kd-stars"><KidsIcon name="star" :size="42" /><KidsIcon name="star" :size="54" /><KidsIcon name="star" :size="42" /></div>
      <div class="kd-two">
        <button class="kd-go" @click="start">Again!</button>
        <button class="kd-plain" @click="emit('back')">Somebody else</button>
      </div>
    </div>
  </div>
</template>

<script setup>
  // The Pawn Game of Fun Screen (kids/pawnRace.js): the child is White, and Penny is one of the pawns
  import { ref, computed } from 'vue'
  import KidsBoard from './KidsBoard.vue'
  import KidsBubble from './KidsBubble.vue'
  import KidsFigure from './KidsFigure.vue'
  import KidsIcon from './KidsIcon.vue'
  import KidsWater from './KidsWater.vue'
  import { START, RIVALS, white, movesOf, play, across, scored, choose } from '@/kids/pawnRace.js'
  import { ORDER, isDark, colour, HINT, smooth, between, useMotion } from '@/kids/board.js'

  const props = defineProps({ rival : { type : Number, required : true } })
  const emit = defineEmits(['back', 'done'])
  const him = RIVALS[props.rival]
  const { run, later, stop } = useMotion()
  const number = (s) => (s[1] - 1) * 8 + "abcdefgh".indexOf(s[0]), nameOf = (i) => "abcdefgh"[i % 8] + ((i >> 3) + 1)
  const any = (list) => list[Math.floor(Math.random() * list.length)]

  const pos = ref(START), turn = ref("w"), from = ref(-1), move = ref(null), t = ref(1), last = ref([]), end = ref("")
  const say = ref(him.hi), shout = ref(""), shown = ref([]), crowned = ref(-1), bonk = ref(1)
  let past = []

  function put(position) {
    stop()
    pos.value = position
    turn.value = "w"
    from.value = crowned.value = -1
    move.value = null
    t.value = bonk.value = 1
    last.value = []
    shown.value = []
    shout.value = end.value = ""
  }
  function start() {
    past = []
    put(START)
    say.value = him.hi
  }
  function shouting(word, ms) {
    shout.value = word
    if (word) later(ms, () => shout.value = "", "shout")
  }
  function tap(i) {
    if (end.value || turn.value != "w" || move.value) return
    const mine = movesOf(pos.value, "w"), there = pos.value[i]
    if (from.value >= 0 && mine.some((m) => m[0] == from.value && m[1] == i)) { go([from.value, i]); return }
    if (white(there)) {
      shown.value = []
      if (mine.some((m) => m[0] == i)) {
        from.value = from.value == i ? -1 : i
        say.value = from.value < 0 ? "Pick a pawn." : there == "p" ? "Go, Penny! Tap a dot." : "Good pick! Tap a dot."
        return
      }
      from.value = -1
      say.value = "Oof! That pawn is stuck."
      shouting("BONK!", 900)
      run(420, (x) => bonk.value = x, () => bonk.value = 1)
      return
    }
    say.value = from.value < 0 ? "Tap one of your white pawns." : there == "." ? "Pawns go forward. Tap a dot!" : "Pawns only munch on the slant!"
  }
  function go(m) {
    if (turn.value == "w") past.push(pos.value)
    from.value = -1
    shown.value = []
    shout.value = ""
    move.value = m
    t.value = 0
    run(Math.abs(m[1] - m[0]) == 16 ? 520 : 420, (x) => t.value = x, () => landed(m))
  }
  function landed(m) {
    const ate = pos.value[m[1]], mine = turn.value == "w", other = mine ? "b" : "w"
    pos.value = play(pos.value, m)
    move.value = null
    t.value = 1
    last.value = m
    if (across(m)) {
      crowned.value = m[1]
      end.value = mine ? "won" : "lost"
      say.value = mine ? him.lose : him.win
      shouting(mine ? "TA-DA!" : "", 1900)
      if (mine) emit('done', him.kind)
      return
    }
    if (!movesOf(pos.value, other).length) {
      end.value = "tie"
      say.value = "Traffic jam! Nobody can move."
      shouting("TIE!", 1900)
      return
    }
    turn.value = other
    shouting(ate != "." ? "MUNCH!" : "", 1000)
    say.value = ate == "p" ? "Penny is out! Her friends keep running!" : mine ? (ate != "." ? him.ouch : any(him.think)) : ate != "." ? him.munch : any(him.move)
    if (mine) later(ate != "." ? 1500 : 1100, () => go(choose(pos.value, "b", props.rival)), "his")
  }
  function oops() {
    if (!past.length) { say.value = "Nothing to take back yet!"; return }
    put(past.pop())
    say.value = "Oops! Okay, try again."
  }
  function showWay() {
    if (turn.value != "w" || move.value || end.value) return
    const m = scored(pos.value, "w", 3)[0].m
    from.value = m[0]
    shown.value = m
    say.value = pos.value[m[1]] != "." ? "Psst! There is a snack!" : "Psst! Try this one."
  }

  const LOOKS = { w : "pawn", p : "penny", b : "black" }, SAID = { w : ", your pawn", p : ", Penny", b : ", black pawn" }
  const cells = computed(() => {
    const mine = from.value < 0 ? [] : movesOf(pos.value, "w").filter((m) => m[0] == from.value).map((m) => m[1])
    return ORDER.map((square) => {
      const i = number(square), c = move.value?.[0] == i ? "." : pos.value[i], can = mine.includes(i)
      return { square, figure : i == crowned.value && white(c) ? (c == "p" ? "queenPenny" : "goldQueen") : LOOKS[c] || "", dot : can && c == ".",
               bg : last.value.includes(i) ? (isDark(square) ? "#d9b93c" : "#fbe58f") : colour(square),
               ring : shown.value.includes(i) || can && c != "." ? HINT : i == from.value ? "#ffd23f" : "",
               label : square + (SAID[c] || "") + (can ? ", you can go here" : "") }
    })
  })
  const mover = computed(() => {
    if (!move.value) return null
    const [x, y] = between(nameOf(move.value[0]), nameOf(move.value[1]), smooth(t.value))
    return { figure : LOOKS[pos.value[move.value[0]]], x, y : y - 18 * Math.sin(Math.PI * t.value), width : 50, up : 27 }
  })
  const shake = computed(() => bonk.value < 1 ? `translateX(${(6 * Math.sin(bonk.value * 22) * (1 - bonk.value)).toFixed(1)}px)` : "none")
</script>
