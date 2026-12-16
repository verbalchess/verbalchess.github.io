<template>
  <div class="rt" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
    <div v-if="working" class="rt-empty" aria-live="polite">{{ workingText }}</div>
    <div v-if="rows.length == 0 && !working" class="rt-empty">{{ emptyText }}</div>
    <!-- each row indented by its depth; a row that wraps goes on further in -->
    <div v-for="(row, r) in rows" :key="r" class="rt-row" :style="{ 'padding-left' : (row.indent * 22 + 20) + 'px' }">
      <span v-if="r == 0 && props.showInit" class="rt-move rt-init" :class="{ 'rt-here' : (props.line || []).length == 0 }"
            role="button" tabindex="0" @click="emit('go', [])" @keyup.enter="emit('go', [])">{{ initLabel }}</span>
      <template v-for="(item, i) in row.items" :key="i">
        <span v-if="item.toggle" class="rt-toggle" role="button" tabindex="0"
              :aria-label="(item.open ? closeLabel : openLabel)"
              @click="toggle(item.toggle)" @keyup.enter="toggle(item.toggle)">{{ item.open ? "(-)" : "(+)" }}</span>
        <span v-else class="rt-move" role="button" tabindex="0"
              :class="{ 'rt-mine' : item.mine, 'rt-here' : item.here, 'rt-note' : item.comment && !props.showComments, 'rt-gap' : item.gap }"
              :title="item.comment || ''"
              @click="emit('go', item.path)" @keyup.enter="emit('go', item.path)">{{ item.text }}<span
                v-if="item.percent != null" class="rt-percent"> {{ item.percent }}</span><span v-if="item.gap" class="rt-ask"> ?</span></span>
        <span v-if="item.comment && props.showComments && !item.toggle" class="rt-comment">{ {{ item.comment }} }</span>
        <span v-if="item.transposed" class="rt-transposed">{{ transposedText }}</span>
      </template>
    </div>
  </div>
</template>

<script setup>
  // The repertoire as a tree, as ChessVis's Tree: each line of moves, and where
  // the opponent has several replies in the repertoire, a branch that (-)
  // closes and (+) opens. Closed, the line goes on with the most played reply.
  // All open to begin with, or all closed with startClosed (the Tree Viewer).
  // The repertoire's own moves are bold; the position on the board is marked;
  // tapping a move goes to it (emit "go" with the moves to it). Replies are in
  // the order players at the repertoire's ratings play them. A position the
  // tree has already shown along another line (a transposition) isn't shown
  // again.
  //
  // With coverage on (the builder's Coverage in Tree), each opponent move
  // shows its % of games (how often the player's games get there), and the
  // gaps show in place, bold with a "?": replies played in at least the
  // repertoire's Percent Target with no answer yet, whether or not they're in
  // the repertoire. That needs the explorer's data for every opponent
  // position, fetched the first time.

  import { ref, watch } from 'vue'
  import { Chess } from 'chess.js'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { translatePhrase, translateEnglishWords } from '@/composables/translation'
  import { loadRepertoires, loadMoves, START_KEY } from '@/composables/repertoireData.js'
  import { positionKey, positionRows, summarizeMoves } from '@/composables/explorerData.js'

  const props = defineProps({
    repertoireId : String,
    line : Array,             // the moves (SAN) to the position on the board
    version : Number,         // goes up when the repertoire changes
    coverage : Boolean,       // % of games and the gaps
    showComments : Boolean,   // the moves' comments, in italics (the Tree Viewer)
    showInit : Boolean,       // "Init" first, for the starting position (the Tree Viewer)
    startClosed : Boolean,    // every branch closed to begin with (the Tree Viewer)
    preview : Object          // instead of a stored repertoire: { color, band, bandTo, positions } (Import)
  })
  // go: a move tapped (the moves to it); branch: a (+) / (-) tapped (the moves to the branch)
  const emit = defineEmits(['go', 'branch'])

  const isDark = ref(useConnectionStore().getDarkmode != "light")
  const emptyText = translatePhrase("No moves yet. Play a move on the board or from the list to add it.")
  const transposedText = "(" + translatePhrase("transposition") + ")"
  const openLabel = translatePhrase("Open branch")
  const closeLabel = translatePhrase("Close branch")
  const initLabel = translateEnglishWords("Init")
  const workingText = translatePhrase("Working out the coverage...")
  const working = ref(false)

  const rows = ref([])
  // the branches tapped, by the moves to them: closed ones, or with
  // startClosed, opened ones
  const toggled = ref(new Set())
  const isOpen = (id) => toggled.value.has(id) == !!props.startClosed

  // ---- the tree: segments of moves, ending where the opponent's replies branch
  // segment = { moves : [{ san, uci, path, white, number, mine, comment }], branch : [segment] | null, id }

  async function build() {
    const repertoire = props.preview ? { percent : 1, ...props.preview }
                                     : loadRepertoires().find((r) => r.id == props.repertoireId)
    if (!repertoire)
      return null
    const all = props.preview ? props.preview.positions : loadMoves(props.repertoireId)
    const shown = new Set()

    // a position's moves at the repertoire's ratings: uci -> { games, percent }
    async function explorerMoves(fen) {
      try {
        const { moves } = summarizeMoves(await positionRows(fen), repertoire.band, repertoire.bandTo)
        return Object.fromEntries(moves.map((m) => [m.uci, m]))
      } catch (e) {
        return {}
      }
    }

    // reach: the % of the player's games that get to chess's position
    async function segment(chess, path, reach) {
      const seg = { moves : [], branch : null, id : path.join(" ") }
      for (;;) {
        const key = positionKey(chess.fen())
        if (shown.has(key)) {
          if (seg.moves.length)
            seg.moves[seg.moves.length - 1].transposed = true
          return seg
        }
        shown.add(key)
        const opponentsTurn = (chess.turn() == "w") != (repertoire.color == "w")
        let list = (all[key] || []).map((m) => ({ ...m }))
        let stats = {}
        if (list.length > 1 || (props.coverage && opponentsTurn))
          stats = await explorerMoves(chess.fen())
        if (props.coverage && opponentsTurn) {
          // the opponent's replies here: the repertoire's, and the gaps
          for (const m of list)
            m.reach = reach * (stats[m.uci] ? stats[m.uci].percent : 0) / 100
          for (const [uci, st] of Object.entries(stats)) {
            const share = reach * st.percent / 100
            if (share >= repertoire.percent && !list.some((m) => m.uci == uci))
              list.push({ uci, comment : "", reach : share, gap : true })
          }
        }
        if (list.length > 1)
          list.sort((a, b) => ((stats[b.uci] || {}).games || 0) - ((stats[a.uci] || {}).games || 0))
        if (list.length == 0) {
          // the player's turn with no answer, in a line at or above the target
          if (props.coverage && !opponentsTurn && seg.moves.length && reach >= repertoire.percent)
            seg.moves[seg.moves.length - 1].gap = true
          return seg
        }
        if (list.length > 1) {
          seg.id = path.join(" ")
          seg.branch = []
          for (const m of list) {
            const next = new Chess(chess.fen())
            const node = moveNode(next, m, path, repertoire)
            if (!node)
              continue
            const child = m.gap ? { moves : [], branch : null, id : "" }
                                : await segment(next, [...path, node.san], m.reach != null ? m.reach : reach)
            child.moves.unshift(node)
            seg.branch.push(child)
          }
          return seg
        }
        const node = moveNode(chess, list[0], path, repertoire)
        if (!node)
          return seg
        path = [...path, node.san]
        seg.moves.push(node)
        if (list[0].gap)
          return seg                 // not in the repertoire: the line stops at the gap
        if (list[0].reach != null)
          reach = list[0].reach
      }
    }

    return segment(new Chess(), [], 100)
  }

  // plays the move on chess; null if it can't be played
  function moveNode(chess, m, path, repertoire) {
    const white = chess.turn() == "w"
    const number = chess.moveNumber()
    let played
    try { played = chess.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] }) } catch (e) { return null }
    return { san : played.san, uci : m.uci, path : [...path, played.san], white, number,
             mine : (white ? "w" : "b") == repertoire.color, comment : m.comment || "",
             reach : m.reach, gap : !!m.gap }
  }

  // ---- rows to show: a closed branch goes on along its first reply
  function flatten(root) {
    const out = []
    const here = (props.line || []).join(" ")
    function add(seg, indent, items) {
      for (const m of seg.moves) {
        const first = items.length == 0
        const text = m.white ? m.number + ". " + m.san : (first ? m.number + "... " + m.san : m.san)
        items.push({ text, path : m.path, mine : m.mine, comment : m.comment, transposed : m.transposed,
                     here : m.path.join(" ") == here, gap : m.gap,
                     percent : (props.coverage && m.reach != null) ? percentText(m.reach) : null })
      }
      if (!seg.branch || seg.branch.length == 0) {
        out.push({ indent, items })
        return
      }
      const open = isOpen(seg.id)
      items.push({ toggle : seg.id, open })
      if (!open) {
        add(seg.branch[0], indent, items)
        return
      }
      out.push({ indent, items })
      for (const child of seg.branch)
        add(child, indent + 1, [])
    }
    if (root && (root.moves.length || root.branch))
      add(root, 0, [])
    return out
  }

  // "21.3%", "0.42%"
  const percentText = (p) => (p >= 10 ? p.toFixed(1) : p >= 1 ? p.toFixed(1) : p.toFixed(2)) + "%"

  var lastTree = null
  var building = 0
  async function refresh() {
    const mine = ++building
    working.value = props.coverage
    const tree = await build()
    if (mine != building)
      return                  // a newer refresh is under way
    lastTree = tree
    working.value = false
    rows.value = flatten(lastTree)
  }

  function toggle(id) {
    emit("branch", id == "" ? [] : id.split(" "))
    const next = new Set(toggled.value)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    toggled.value = next
    rows.value = flatten(lastTree)
  }

  watch(() => props.version, refresh)
  watch(() => props.preview, refresh)
  watch(() => props.coverage, refresh)
  // the position moved (by voice, or < and >): open the branches along the way
  // to it, so it shows in the tree (a closed branch shows only its first reply)
  function openAlong(line) {
    if (!lastTree || !line || !line.length)
      return
    const next = new Set(toggled.value)
    function walk(seg) {
      if (!seg || !seg.branch || !seg.branch.length)
        return
      const at = seg.id == "" ? 0 : seg.id.split(" ").length
      if (line.length <= at || line.slice(0, at).join(" ") != seg.id)
        return
      const child = seg.branch.find((c) => c.moves.length && c.moves[0].san == line[at])
      if (!child)
        return
      if (child != seg.branch[0] && !isOpen(seg.id)) {
        if (next.has(seg.id)) next.delete(seg.id)
        else next.add(seg.id)
      }
      walk(child)
    }
    walk(lastTree)
    toggled.value = next
  }
  watch(() => (props.line || []).join(" "), () => { openAlong(props.line); rows.value = flatten(lastTree) })
  refresh()
</script>

<style scoped>
.rt { font-size: 1em; line-height: 1.8; }
.rt-row { border-bottom: 1px dotted rgba(128, 128, 128, 0.5); padding: 2px 0; text-indent: -16px; }
.rt-comment { font-style: italic; margin-right: 8px; opacity: 0.9; }
.rt-init { margin-right: 10px; }
.rt-move { margin-right: 8px; cursor: pointer; white-space: nowrap; }
.rt-mine { font-weight: bold; }
.rt-here { outline: 2px solid #9aa0a6; border-radius: 3px; padding: 0 2px; }
.rt-note { text-decoration: underline dotted; }
.rt-gap { font-weight: bold; color: #ff8a80; }
.rt-ask { font-weight: bold; color: #ff8a80; }
.rt.text-light .rt-gap, .rt.text-light .rt-ask { color: #c62828; }
.rt-percent { font-size: 0.85em; opacity: 0.8; margin-left: 4px; }
.rt-toggle { color: #f5d742; font-weight: bold; margin-right: 8px; cursor: pointer; }
.rt-transposed { opacity: 0.7; font-size: 0.85em; margin-right: 8px; }
.rt-empty { opacity: 0.8; padding: 8px; }
</style>
