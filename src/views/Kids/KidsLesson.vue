<template>
  <div class="kd-screen" :class="{ 'kd-playing' : round >= 0 }">
    <KidsWater />
    <div class="kd-top">
      <button class="kd-back" aria-label="Back to the pond" @click="emit('back')"><KidsIcon name="back" /></button>
      <h1>{{ lesson.title }}</h1>
      <div class="kd-rounds" role="img" :aria-label="'Round ' + Math.max(1, round + 1) + ' of ' + lesson.rounds.length">
        <span v-for="(r, i) in lesson.rounds" :key="i" :style="{ background : i < round || won ? '#ffb400' : i == round ? '#fff' : 'transparent' }"></span>
      </div>
    </div>

    <template v-if="round < 0">
      <div class="kd-story">
        <svg :viewBox="scene.box" preserveAspectRatio="xMidYMid slice" aria-hidden="true" :style="{ background : scene.sky }" v-html="scene.svg"></svg>
        <div class="kd-tale">
          <p>{{ lesson.tale }}</p>
          <button v-if="canReadAloud()" class="kd-speaker" aria-label="Read to me" @click="readAloud([lesson.tale, lesson.board].filter(Boolean).join(' '))"><KidsIcon name="speaker" :size="32" /></button>
        </div>
        <div v-if="lesson.board" class="kd-meet"><span :style="{ background : colour('a2') }"><KidsPiece :id="'w' + lesson.piece" :width="56" /></span><p>{{ lesson.board }}</p></div>
      </div>
      <button class="kd-go kd-bottom" @click="begin(0)">{{ lesson.go }}</button>
    </template>

    <template v-else>
      <KidsBubble :say="say"><KidsFigure :name="figure" :width="figure == 'hop' ? 98 : 88" /></KidsBubble>
      <KidsBoard :cells="cells" :mover="mover" :shake="shake" :shout="shout" :shoutLow="Number(at[1]) > 4" @tap="tap" />
      <div v-if="!won" class="kd-under-board"><button class="kd-plain" @click="showWay"><KidsIcon name="bulb" :size="36" />Show me</button></div>
      <div v-else class="kd-under-board">
        <div class="kd-stars"><KidsIcon name="star" :size="34" /><KidsIcon name="star" :size="46" /><KidsIcon name="star" :size="34" /></div>
        <button class="kd-go" @click="emit('next')">Next<KidsIcon name="next" /></button>
      </div>
    </template>
  </div>
</template>

<script setup>
  // One lesson of Fun Screen: its story, then its rounds (kids/stories.js). Everything is tapped. A wrong
  // tap gets a funny reason and costs nothing; Show me points out the next square.
  import { ref, computed } from 'vue'
  import KidsBoard from './KidsBoard.vue'
  import KidsBubble from './KidsBubble.vue'
  import KidsFigure from './KidsFigure.vue'
  import KidsIcon from './KidsIcon.vue'
  import KidsPiece from './KidsPiece.vue'
  import KidsWater from './KidsWater.vue'
  import { LESSONS, WORDS } from '@/kids/stories.js'
  import { sceneOf } from '@/kids/cast.js'
  import { ORDER, isDark, colour, HINT, smooth, between, squash, useMotion } from '@/kids/board.js'
  import { readAloud, stopReading, canReadAloud } from '@/kids/readAloud.js'
  import { reach, attacked } from '@/composables/firstSteps.js'

  const props = defineProps({ step : { type : String, required : true } })
  const emit = defineEmits(['back', 'done', 'next', 'board'])      // board: it's on the screen now; done: finished, for the stars; next: on to the pond
  const lesson = LESSONS[props.step]
  const scene = lesson.tale ? sceneOf(props.step) : null
  const { run, later } = useMotion()

  const round = ref(-1), at = ref("a1"), to = ref("a1"), t = ref(1), bonk = ref(1), landing = ref(1)
  const say = ref(""), shout = ref(""), hint = ref(""), steps = ref([])
  const got = ref([]), busy = ref(false), won = ref(false)
  const crowned = ref(false)                              // a pawn that has got to the end
  const now = computed(() => lesson.rounds[Math.max(0, round.value)])
  const kind = computed(() => crowned.value || now.value.as == "queenPenny" ? "q" : lesson.piece)
  // who talks in the bubble; the board has the usual pieces
  const figure = computed(() => crowned.value ? "queenPenny" : now.value.as || lesson.figure)
  const friends = computed(() => now.value.friends || {})
  const foes = computed(() => Object.fromEntries(Object.entries(now.value.foes || {}).filter(([s]) => !got.value.includes(s))))
  const watched = computed(() => lesson.piece == "k" ? attacked(foes.value) : [])

  function moves(from) {
    const list = reach(kind.value, from, Object.keys(friends.value), Object.keys(foes.value))
    return kind.value == "k" ? list.filter((s) => !watched.value.includes(s)) :
           now.value.slow ? list.filter((s) => Math.abs(s[1] - from[1]) < 2) : list
  }
  function begin(n) {
    stopReading()
    round.value = n
    emit('board')
    at.value = to.value = now.value.at
    t.value = bonk.value = landing.value = 1
    got.value = []
    steps.value = []
    hint.value = ""
    busy.value = crowned.value = false
    say.value = now.value.say
    shouting(now.value.shout || "", 1300)
  }
  function shouting(word, ms = 1300) {
    shout.value = word
    if (word) later(ms, () => shout.value = "", "shout")
  }

  // ---- a wrong tap: why not
  function refuse(where) {
    hint.value = ""
    steps.value = []
    const across = "abcdefgh".indexOf(where[0]) - "abcdefgh".indexOf(at.value[0]), up = where[1] - at.value[1]
    if (kind.value == "p") {
      if (across == 0 && up == 1) bump("Oof! She can't push him.", "BONK!")
      else say.value = up < 0 ? "Nope! Penny never goes back." : up == 0 ? "Her feet only go forward!"
                     : across && up == 1 ? "No snack there! She slants only to munch."
                     : !across && up == 2 && now.value.slow ? "Whoa! One little step first." : "Too far! Her legs are short."
      return
    }
    if (!lesson.no) { say.value = "Straight or slanted, Your Majesty!"; return }
    const inLine = !across || !up || Math.abs(across) == Math.abs(up)
    const mayWay = kind.value == "r" ? !across || !up : kind.value == "b" ? Math.abs(across) == Math.abs(up) : inLine
    const blocked = kind.value == "k" ? Math.max(Math.abs(across), Math.abs(up)) == 1 : kind.value == "n" ? !!friends.value[where] : mayWay
    if (blocked) bump(lesson.no.blocked, lesson.no.shout)
    else say.value = lesson.no.way
  }
  function bump(why, word) {
    say.value = why
    shouting(word, 1000)
    run(420, (x) => bonk.value = x, () => bonk.value = 1)
  }

  function tap(square) {
    if (busy.value || won.value || square == at.value) return
    if (!moves(at.value).includes(square)) { refuse(square); return }
    busy.value = true
    hint.value = ""
    to.value = square
    t.value = 0
    const zoom = kind.value == "p" && square[1] - at.value[1] == 2
    shouting(zoom ? "WHOOSH!" : "")
    if (kind.value == "n") {
      steps.value = footprints(at.value, square)
      run(1000, (x) => t.value = x, () => {
        at.value = square
        t.value = 1
        run(300, (x) => landing.value = x, () => { landing.value = 1; landed(square) })
      })
    }
    else run({ p : zoom ? 620 : 460, k : 420 }[kind.value] || 620, (x) => t.value = x, () => landed(square))
  }
  function landed(square) {
    const munch = !!foes.value[square], goals = now.value.goals
    at.value = to.value = square
    t.value = 1
    steps.value = []
    if ((munch || goals.includes(square)) && !got.value.includes(square)) got.value = [...got.value, square]
    const queened = kind.value == "p" && square[1] == "8"
    if (queened) crowned.value = true
    const done = now.value.flee || goals.every((s) => got.value.includes(s)), last = round.value == lesson.rounds.length - 1
    shouting(queened ? "TA-DA!" : munch ? lesson.no?.munch || "MUNCH!" : done ? now.value.cheer || "" : "")
    say.value = done ? now.value.yes : goals.includes(square) ? "Got one! More, more!" : "Good move! Keep going."
    if (!done) busy.value = false
    else if (last) { won.value = true; emit('done', props.step) }
    else later(2300, () => begin(round.value + 1), "round")
  }

  // ---- Show me: the first move of the shortest way
  function showWay() {
    if (busy.value || won.value) return
    const goals = now.value.flee ? moves(at.value) : now.value.goals.filter((s) => !got.value.includes(s)), seen = new Set([at.value])
    let row = moves(at.value).map((s) => [s, s]), first = ""
    while (row.length && !first) {
      first = row.find(([, s]) => goals.includes(s))?.[0] || ""
      const next = []
      for (const [start, s] of row) for (const n of moves(s)) if (!seen.has(n)) { seen.add(n); next.push([start, n]) }
      row = next
    }
    if (!first) return
    if (kind.value == "n") { steps.value = footprints(at.value, first); say.value = "One, two, then one to the side." }
    else { hint.value = first; say.value = "Psst! Tap the orange square." }
  }
  // the knight's way: two squares, then one to the side
  function footprints(a, b) {
    const f = "abcdefgh".indexOf(a[0]), r = Number(a[1]), x = "abcdefgh".indexOf(b[0]) - f, y = b[1] - r
    const name = (c, d) => "abcdefgh"[c] + d
    return Math.abs(y) == 2 ? [name(f, r + y / 2), name(f, r + y), b] : [name(f + x / 2, r), name(f + x, r), b]
  }

  // ---- what's on the board
  const cells = computed(() => {
    const open = busy.value || won.value ? [] : moves(at.value), g = now.value
    return ORDER.map((s) => {
      const foe = foes.value[s], friend = s != at.value && friends.value[s], star = !foe && !got.value.includes(s) && g.goals.includes(s) && !(g.foes || {})[s]
      const danger = !won.value && watched.value.includes(s) && !foe, foot = steps.value.indexOf(s)
      return { square : s, star, piece : foe ? "b" + foe : friend ? "w" + friend : "",
               dot : open.includes(s) && !star && !foe,
               bg : danger ? (isDark(s) ? "#e8705c" : "#ffb3a3") : colour(s),
               ring : foot >= 0 ? (foot == 2 ? HINT : "#0b3440") : s == hint.value ? HINT : "",
               foot : foot < 0 || star || (friend && foot < 2) ? "" : ["1", "2", "1"][foot], footFill : foot == 2 ? "#ff9a3c" : "#fff",
               label : s + (s == at.value ? ", " + "your " + WORDS[kind.value] : foe ? ", black " + WORDS[foe] : friend ? ", a friend, " + WORDS[friend] : star ? ", star" : "") +
                       (danger ? ", danger" : open.includes(s) ? ", can go here" : "") }
    })
  })
  const mover = computed(() => {
    const flying = t.value < 1, k = kind.value
    let far = flying ? smooth(t.value) : 0, lift = flying ? { p : 22, k : 12 }[k] * Math.sin(Math.PI * t.value) || 0 : 0, tall = 1
    if (k == "n" && flying) {                              // crouch, then jump
      far = Math.max(0, (t.value - 0.18) / 0.82)
      lift = 260 * far * (1 - far)
      tall = far > 0 ? 1 + 0.12 * Math.sin(Math.PI * far) : 1 - 0.28 * Math.sin(Math.PI / 2 * t.value / 0.18)
    }
    else if (flying) tall = 1 + 0.12 * Math.sin(Math.PI * t.value)
    else if (landing.value < 1) tall = 1 - 0.25 * Math.sin(Math.PI * landing.value)
    else if (bonk.value < 1) tall = 1 - 0.16 * Math.sin(Math.PI * bonk.value)
    const [x, y] = between(at.value, to.value, far)
    return { piece : "w" + k, x, y : y - lift, squash : squash(tall) }
  })
  const shake = computed(() => bonk.value < 1 ? `translateX(${(6 * Math.sin(bonk.value * 22) * (1 - bonk.value)).toFixed(1)}px)` : "none")

  if (!lesson.tale) begin(0)                              // (Hop needs no story)
</script>
