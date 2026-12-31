<template>
  <ion-page id="kids-page">
    <ion-content :scroll-y="false">
      <div ref="room" class="kd-room" :class="{ 'kd-room-grown' : screen == 'grownups' }">
        <div class="kd-stage" :class="{ 'kd-side' : side }" :style="{ width : width + 'px', height : height + 'px', transform : `translate(-50%, -50%) scale(${scale})` }">
          <KidsPond v-if="screen == 'pond'" :height="height" :from="from" @open="open" @play="screen = 'play'" @grownups="screen = 'grownups'" />
          <KidsPlay v-else-if="screen == 'play'" :game="game" @game="(id) => game = id" @against="(i) => { rival = i; screen = game == 'big' ? 'big' : 'race' }" />
          <KidsHop v-else-if="screen == 'hop'" :height="height" />
          <KidsRace v-else-if="screen == 'race'" :rival="rival" @back="screen = 'play'" @done="markDone" />
          <KidsGame v-else-if="screen == 'big'" :rival="rival" @back="screen = 'play'" @done="markDone" />
          <KidsLesson v-else-if="screen == 'lesson'" :key="step" :step="step" @board="onBoard = true" @back="toPond" @done="markDone" @next="toPond" />
          <KidsGrownups v-else @back="toPond" @preferences="emit('where-next', '/accountmenu')" @version="toKidsVersion" />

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
  //   play      the Pawn Game (KidsPlay, KidsRace), and the Big Game: a whole game of chess (KidsGame)
  //   hop       My Hop: what he wears, and the stickers (KidsHop)
  //   grownups  what's finished, and the way out to Preferences (KidsGrownups)
  import { IonPage, IonContent } from '@ionic/vue'
  import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
  import KidsPond from './KidsPond.vue'
  import KidsLesson from './KidsLesson.vue'
  import KidsPlay from './KidsPlay.vue'
  import KidsRace from './KidsRace.vue'
  import KidsGame from './KidsGame.vue'
  import KidsHop from './KidsHop.vue'
  import KidsGrownups from './KidsGrownups.vue'
  import KidsIcon from './KidsIcon.vue'
  import { nextStep, markDone, PATH } from '@/kids/progress.js'
  import { stopReading } from '@/kids/readAloud.js'
  import '@/kids/kids.css'

  const emit = defineEmits(['where-next'])
  // From the grown-ups' page to the choice of version. Changed to Regular Text or Fun Text, its
  // Done goes to the Beginner's Guide's menu, not the main menu (Henry, Dec 30): that is where
  // a parent chose the pond, and where the rest for a beginner is. (Where the Guide isn't shown
  // yet, the main menu. Left on Fun Screen, the pond.)
  function toKidsVersion() {
    openedFrom("/kidsversion", useConnectionStore().getPreview ? GUIDE_HOME : "/")
    emit("where-next", "/kidsversion")
  }
  import { openedFrom } from '@/composables/menuReturn.js'
  import { GUIDE_HOME } from '@/composables/beginnersGuide.js'
  import { useConnectionStore } from '@/stores/connectionStore'
  const screen = ref("pond"), step = ref("penny"), rival = ref(0), game = ref("pawns"), from = ref(-1)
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

  // Every screen is drawn 390 wide and 744 to 900 tall, and made to fit: phones, tablets, either way up.
  // With a board, the board comes first (Henry, Dec 25: as big as possible, a child's finger isn't that
  // accurate): it fills the width of a phone, and what's around it gets smaller. On a screen that's
  // wider than tall it fills the height, with the words beside it
  const room = ref(null), scale = ref(1), width = ref(390), height = ref(844), side = ref(false)
  const onBoard = ref(false)
  watch(screen, (now) => { stopReading(); onBoard.value = now == "race" || now == "big" })
  watch(onBoard, () => fit(), { flush : "sync" })
  function fit() {
    const box = room.value
    if (!box || !box.clientWidth || !box.clientHeight) return
    const style = getComputedStyle(box), tall = box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    const wide = box.clientWidth
    side.value = onBoard.value && wide > 1.15 * tall
    if (side.value) {
      scale.value = Math.min(tall / 398, wide / 640)
      width.value = Math.min(760, wide / scale.value)
    }
    else {
      scale.value = Math.min(wide / 390, tall / (onBoard.value ? 592 : 744))
      width.value = 390
    }
    height.value = Math.round(Math.min(900, tall / scale.value))
  }
  let watcher = null
  onMounted(() => { watcher = new ResizeObserver(fit); watcher.observe(room.value); fit() })
  onBeforeUnmount(() => { watcher?.disconnect(); stopReading() })
</script>
