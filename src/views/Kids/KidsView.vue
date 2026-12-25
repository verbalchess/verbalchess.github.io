<template>
  <ion-page id="kids-page">
    <ion-content :scroll-y="false">
      <div ref="room" class="kd-room" :class="{ 'kd-room-grown' : screen == 'grownups' }">
        <div class="kd-stage" :style="{ width : WIDE + 'px', height : height + 'px', transform : `translate(-50%, -50%) scale(${scale})` }">
          <KidsPond v-if="screen == 'pond'" :height="height" :from="from" @open="open" @play="screen = 'play'" @grownups="screen = 'grownups'" />
          <KidsPlay v-else-if="screen == 'play'" @race="(i) => { rival = i; screen = 'race' }" />
          <KidsHop v-else-if="screen == 'hop'" :height="height" />
          <KidsRace v-else-if="screen == 'race'" :rival="rival" @back="screen = 'play'" @done="markDone" />
          <KidsLesson v-else-if="screen == 'lesson'" :key="step" :step="step" @back="toPond" @done="markDone" @next="toPond" />
          <KidsGrownups v-else @back="toPond" @preferences="emit('where-next', '/accountmenu')" @version="emit('where-next', '/kidsversion')" />

          <nav v-if="['pond', 'play', 'hop'].includes(screen)" class="kd-tabs" aria-label="Places">
            <button v-for="[id, label] in [['pond', 'Pond'], ['play', 'Play'], ['hop', 'My Hop']]" :key="id" :data-tab="id" :class="{ 'kd-on' : screen == id }" :aria-current="screen == id ? 'page' : null"
                    @click="id == 'pond' ? toPond() : screen = id"><KidsIcon :name="id" :size="38" />{{ label }}</button>
          </nav>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Fun Screen: the kids' version of the program (Preferences > Kids' Version), for ages 6 to 9. It opens
  // in place of the main menu. All tapping: it never listens, and it reads aloud only when the speaker is
  // tapped (Henry, Dec 24). It was a design first ("Verbal Chess for kids: the Pond").
  //   pond      the path, a lily pad for each lesson (KidsPond, KidsLesson)
  //   play      the Pawn Game (KidsPlay, KidsRace)
  //   hop       My Hop: what he wears, and the stickers (KidsHop)
  //   grownups  what's finished, and the way out to Preferences (KidsGrownups)
  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
  import KidsPond from './KidsPond.vue'
  import KidsLesson from './KidsLesson.vue'
  import KidsPlay from './KidsPlay.vue'
  import KidsRace from './KidsRace.vue'
  import KidsHop from './KidsHop.vue'
  import KidsGrownups from './KidsGrownups.vue'
  import KidsIcon from './KidsIcon.vue'
  import { nextStep, markDone, PATH } from '@/kids/progress.js'
  import { stopReading } from '@/kids/readAloud.js'
  import '@/kids/kids.css'

  const emit = defineEmits(['where-next'])
  const screen = ref("pond"), step = ref("penny"), rival = ref(0), from = ref(-1)
  // where Hop was when the lesson began: he jumps on from there
  let was = nextStep()
  function open(which) {
    was = Math.min(nextStep(), PATH.length - 1)
    step.value = which
    screen.value = "lesson"
  }
  function toPond() {
    from.value = screen.value == "lesson" ? was : -1
    screen.value = "pond"
  }
  watch(screen, stopReading)

  // Every screen is drawn 390 wide and 744 to 900 tall, and made to fit: phones, tablets, either way up
  const WIDE = 390, room = ref(null), scale = ref(1), height = ref(844)
  function fit() {
    const box = room.value
    if (!box || !box.clientWidth || !box.clientHeight) return
    const style = getComputedStyle(box), tall = box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    scale.value = Math.min(box.clientWidth / WIDE, tall / 744)
    height.value = Math.round(Math.min(900, tall / scale.value))
  }
  let watcher = null
  onMounted(() => { watcher = new ResizeObserver(fit); watcher.observe(room.value); fit() })
  onBeforeUnmount(() => { watcher?.disconnect(); stopReading() })
</script>
