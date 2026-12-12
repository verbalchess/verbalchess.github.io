<template>
  <div class="rt" :class="{ 'text-dark' : isDark, 'text-light' : !isDark }">
    <div v-if="rows.length == 0" class="rt-empty">{{ emptyText }}</div>
    <div v-for="(row, r) in rows" :key="r" class="rt-row" :style="{ 'padding-left' : (row.indent * 18 + 4) + 'px' }">
      <template v-for="(item, i) in row.items" :key="i">
        <span v-if="item.toggle" class="rt-toggle" role="button" tabindex="0"
              :aria-label="(item.open ? closeLabel : openLabel)"
              @click="toggle(item.toggle)" @keyup.enter="toggle(item.toggle)">{{ item.open ? "(-)" : "(+)" }}</span>
        <span v-else class="rt-move" role="button" tabindex="0"
              :class="{ 'rt-mine' : item.mine, 'rt-here' : item.here, 'rt-note' : item.comment }"
              :title="item.comment || ''"
              @click="emit('go', item.path)" @keyup.enter="emit('go', item.path)">{{ item.text }}</span>
        <span v-if="item.transposed" class="rt-transposed">{{ transposedText }}</span>
      </template>
    </div>
  </div>
</template>

<script setup>
  // The repertoire as a tree, as ChessVis's Tree: each line of moves, and where
  // the opponent has several replies in the repertoire, a branch that (-)
  // closes and (+) opens. Closed, the line goes on with the most played reply.
  // The repertoire's own moves are bold; the position on the board is marked;
  // tapping a move goes to it (emit "go" with the moves to it). Replies are in
  // the order players at the repertoire's ratings play them. A position the
  // tree has already shown along another line (a transposition) isn't shown
  // again.

  import { ref, watch } from 'vue'
  import { Chess } from 'chess.js'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { translatePhrase } from '@/composables/translation'
  import { loadRepertoires, loadMoves, START_KEY } from '@/composables/repertoireData.js'
  import { positionKey, positionRows, summarizeMoves } from '@/composables/explorerData.js'

  const props = defineProps({
    repertoireId : String,
    line : Array,             // the moves (SAN) to the position on the board
    version : Number          // goes up when the repertoire changes
  })
  const emit = defineEmits(['go'])

  const isDark = ref(useConnectionStore().getDarkmode != "light")
  const emptyText = translatePhrase("No moves yet. Play a move on the board or from the list to add it.")
  const transposedText = "(" + translatePhrase("transposition") + ")"
  const openLabel = translatePhrase("Open branch")
  const closeLabel = translatePhrase("Close branch")

  const rows = ref([])
  const closed = ref(new Set())     // the branches closed, by the moves to them

  // ---- the tree: segments of moves, ending where the opponent's replies branch
  // segment = { moves : [{ san, uci, path, white, number, mine, comment }], branch : [segment] | null, id }

  async function build() {
    const repertoire = loadRepertoires().find((r) => r.id == props.repertoireId)
    if (!repertoire)
      return null
    const all = loadMoves(props.repertoireId)
    const shown = new Set()

    async function order(fen, list) {
      if (list.length < 2)
        return list
      try {
        const { moves } = summarizeMoves(await positionRows(fen), repertoire.band, repertoire.bandTo)
        const games = Object.fromEntries(moves.map((m) => [m.uci, m.games]))
        return list.slice().sort((a, b) => (games[b.uci] || 0) - (games[a.uci] || 0))
      } catch (e) {
        return list
      }
    }

    async function segment(chess, path) {
      const seg = { moves : [], branch : null, id : path.join(" ") }
      for (;;) {
        const key = positionKey(chess.fen())
        if (shown.has(key)) {
          if (seg.moves.length)
            seg.moves[seg.moves.length - 1].transposed = true
          return seg
        }
        shown.add(key)
        const list = await order(chess.fen(), all[key] || [])
        if (list.length == 0)
          return seg
        if (list.length > 1) {
          seg.id = path.join(" ")
          seg.branch = []
          for (const m of list) {
            const next = new Chess(chess.fen())
            const node = moveNode(next, m, path, repertoire)
            if (!node)
              continue
            const child = await segment(next, [...path, node.san])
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
      }
    }

    return segment(new Chess(), [])
  }

  // plays the move on chess; null if it can't be played
  function moveNode(chess, m, path, repertoire) {
    const white = chess.turn() == "w"
    const number = chess.moveNumber()
    let played
    try { played = chess.move({ from : m.uci.slice(0, 2), to : m.uci.slice(2, 4), promotion : m.uci[4] }) } catch (e) { return null }
    return { san : played.san, uci : m.uci, path : [...path, played.san], white, number,
             mine : (white ? "w" : "b") == repertoire.color, comment : m.comment || "" }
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
                     here : m.path.join(" ") == here })
      }
      if (!seg.branch || seg.branch.length == 0) {
        out.push({ indent, items })
        return
      }
      const open = !closed.value.has(seg.id)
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

  var lastTree = null
  async function refresh() {
    lastTree = await build()
    rows.value = flatten(lastTree)
  }

  function toggle(id) {
    const next = new Set(closed.value)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    closed.value = next
    rows.value = flatten(lastTree)
  }

  watch(() => props.version, refresh)
  watch(() => (props.line || []).join(" "), () => { rows.value = flatten(lastTree) })
  refresh()
</script>

<style scoped>
.rt { font-size: 1em; line-height: 1.8; }
.rt-row { border-bottom: 1px dotted rgba(128, 128, 128, 0.5); padding: 2px 0; }
.rt-move { margin-right: 8px; cursor: pointer; white-space: nowrap; }
.rt-mine { font-weight: bold; }
.rt-here { outline: 2px solid #9aa0a6; border-radius: 3px; padding: 0 2px; }
.rt-note { text-decoration: underline dotted; }
.rt-toggle { color: #f5d742; font-weight: bold; margin-right: 8px; cursor: pointer; }
.rt-transposed { opacity: 0.7; font-size: 0.85em; margin-right: 8px; }
.rt-empty { opacity: 0.8; padding: 8px; }
</style>
