<template>
  <div class="kd-screen">
    <KidsWater />
    <div class="kd-top"><h1 class="kd-big">My Hop</h1><div class="kd-count"><KidsIcon name="star" :size="28" />{{ stars }}</div></div>
    <div class="kd-myhop">
      <div class="kd-hop-stand">
        <svg width="240" height="88" viewBox="0 0 300 110" aria-hidden="true"><path d="M160 58L285 42A140 42 0 1 1 236 25z" fill="#3f9c50" stroke="#0b3440" stroke-width="4" stroke-linejoin="round"/></svg>
        <KidsFigure name="hop" :width="hopWidth" :hat="hat" :label="'Hop' + (hat ? ' wearing: ' + CLOTHES[hat].name : '')" />
      </div>
      <div class="kd-card">
        <h2 aria-live="polite">{{ say }}</h2>
        <div class="kd-hats">
          <button v-for="(c, key) in CLOTHES" :key="key" :data-hat="key" :aria-label="c.name + (locked(key) ? ', locked' : '')" :aria-pressed="hat == key" :class="{ 'kd-on' : hat == key }" @click="wear(key)">
            <svg width="58" height="50" :viewBox="HATS[key].box" aria-hidden="true" v-html="HATS[key].svg"></svg>
            <KidsIcon v-if="locked(key)" name="lock" :size="28" class="kd-lock" />
          </button>
        </div>
      </div>
      <div class="kd-card kd-green">
        <h2>My stickers</h2>
        <div class="kd-stickers">
          <span v-for="(s, i) in STICKERS" :key="s[0]" :class="{ 'kd-none' : !done[s[0]] }" :style="done[s[0]] ? { background : s[2], transform : `rotate(${i % 2 ? 6 : -7}deg)` } : {}"
                role="img" :aria-label="done[s[0]] ? s[3] : 'A sticker to win'">
            <KidsFigure v-if="done[s[0]]" :name="s[1]" :width="30" /><template v-else>?</template>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { ref } from 'vue'
  import KidsFigure from './KidsFigure.vue'
  import KidsIcon from './KidsIcon.vue'
  import KidsWater from './KidsWater.vue'
  import { HATS } from '@/kids/cast.js'
  import { doneSteps, starCount, hatWorn, wearHat } from '@/kids/progress.js'
  const props = defineProps({ height : { type : Number, required : true } })
  const done = doneSteps(), stars = starCount(done), hopWidth = props.height < 800 ? 142 : 190
  // the first three are there from the start; the crown is won at the end of the path
  const CLOTHES = { party : { name : "Party hat", line : "Ooh, a party!" }, shades : { name : "Sunglasses", line : "Too cool for the pool!" },
                    bow : { name : "Bow tie", line : "Fancy frog, coming through!" }, crown : { name : "Crown", line : "King of the pond!" } }
  const STICKERS = [["penny", "penny", "#ff9ab5", "Penny"], ["rook", "rook", "#ffb25e", "Rumble the rook"], ["bishop", "bishop", "#c9b3f5", "Slink the bishop"], ["queen", "queen", "#ffc4d2", "The queen"],
                    ["king", "king", "#8fe3f0", "The king"], ["knight", "knight", "#ffe27a", "The knight"], ["crown", "queenPenny", "#a9e6a0", "Queen Penny"],
                    ["turtle", "turtle", "#d4f0a0", "Snooze"], ["duck", "duck", "#bfeef5", "Waddle"], ["fish", "fish", "#a8e6ed", "Gulp"],
                    ["big_turtle", "turtle", "#ffd23f", "Snooze, the Big Game"], ["big_duck", "duck", "#ff9ab5", "Waddle, the Big Game"], ["big_fish", "fish", "#ffd23f", "Gulp, the Big Game"]]
  const locked = (key) => key == "crown" && !done.crown
  const hat = ref(hatWorn()), say = ref(hat.value ? CLOTHES[hat.value].line : "Pick one for Hop!")
  function wear(key) {
    if (locked(key)) { say.value = "Finish the path to win the crown!"; return }
    hat.value = hat.value == key ? "" : key
    wearHat(hat.value)
    say.value = hat.value ? CLOTHES[key].line : "Just Hop! Pick one if you like."
  }
</script>
