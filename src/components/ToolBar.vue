<template>
  
 <ion-footer ref="footer" :style="styleHeight" :class="{ 'eg-toolbar' : eyeGaze }">
    <!-- <div id="speech_text">
      BLAH
    </div> -->
    <div :style="eyeGaze ? null : 'display: inline;'" :class="{ 'eg-cell' : eyeGaze }"
         v-for="item in shown" v-bind:key="item.key">
      <ion-button size="medium" class="ion-text-wrap ion-no-margin ion-no-padding"
                  :disabled="item.disabled"
                  :class="eyeGaze ? { 'eg-extra' : item.extra } : {
                    button_count_1 : elements.length == 1 ,
                    button_count_2 : elements.length == 2 ,
                    button_count_3 : elements.length == 3 ,
                    button_count_4 : elements.length == 4 ,
                    button_count_5 : elements.length == 5 ,
                    button_count_6 : elements.length == 6 ,
                    button_count_7 : elements.length == 7 
                  }"

                  @click="onClickButton(item)">
          <ion-icon v-if="item.icon" :icon="item.icon" aria-hidden="true" class="eg-icon"></ion-icon>
          {{ item.label }}
      </ion-button>

    </div>
  </ion-footer>

</template>

<script setup>

import { IonIcon,IonButton, IonFooter} from '@ionic/vue';
import { caretUpOutline , caretDownOutline } from 'ionicons/icons';

import { ref , watch, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { toolbarHeight, scrollPage } from '@/composables/screenSize'
import { isEyeGaze } from '@/composables/eyegaze.js'
import { translateEnglishWords } from '@/composables/translation';

const props = defineProps({
  elements : Array,
  trigger : {
    type : Number,
    default : 0
  },
  // EyeGaze Chess: the id of the list this toolbar is under. When the list is longer
  // than the screen, the toolbar gets Up and Down, since scrolling by eye is very hard
  scroll : {
    type : String,
    default : ""
  }
})

const emit = defineEmits(['toolbar-click'])

const styleHeight = ref("height:" + toolbarHeight() + "px;")

// EyeGaze Chess (composables/eyegaze.js): the toolbar is twice as high, and it adds
//   Up, Down: when the list named in "scroll" is longer than the screen
//   Done: always last, so it is in the same corner on every screen. It presses the Done
//         of the top line this toolbar is under, so no screen needs to change for it
// and leaves out Explain: the help pages are small text to scroll, and the other buttons
// stay wide.
const eyeGaze = isEyeGaze()
const footer = ref(null)
const hasDone = ref(false)
const canScroll = ref(false), atTop = ref(true), atBottom = ref(false)
const EXPLAIN = translateEnglishWords("Explain")

const shown = computed(() => {
  // (the trigger is read so that this is worked out again when a screen changes a button in
  // place, a label or whether it's off, and raises the trigger: the Explain tour does. Without
  // it the buttons kept their first state: Next stayed off, the language button kept its name)
  void props.trigger
  const list = (props.elements || []).map((item) => ({ ...item, key : "e" + item.index, own : true }))
  if (!eyeGaze)
    return list
  // ("Explain", and the main menu's "Explain & Show New Info")
  const buttons = list.filter((item) => !String(item.label).startsWith(EXPLAIN))
  if (canScroll.value) {
    buttons.push({ key : "up", extra : "up", label : translateEnglishWords("Up"), icon : caretUpOutline, disabled : atTop.value })
    buttons.push({ key : "down", extra : "down", label : translateEnglishWords("Down"), icon : caretDownOutline, disabled : atBottom.value })
  }
  if (hasDone.value)
    buttons.push({ key : "done", extra : "done", label : translateEnglishWords("Done"), disabled : false })
  return buttons
})

function onClickButton (item) {
  if (item.own)
    emit("toolbar-click",item.index)
  else if (item.extra == "done")
    topLineDone()?.click()
  else
    scrollPage(list(), item.extra)
}

// the screen this toolbar belongs to: the nearest box around it that also holds a top line
function screen() {
  for (let box = footer.value?.$el?.parentElement; box; box = box.parentElement) {
    if (box.querySelector(".topline-done"))
      return box
    if (box.tagName == "ION-CONTENT" || box.tagName == "ION-PAGE")
      break
  }
  return null
}
const visible = (element) => element.getClientRects().length > 0
// the top line's Done, when it shows one
function topLineDone() {
  const box = screen()
  return box ? [...box.querySelectorAll(".topline-done")].find(visible) || null : null
}
function list() {
  if (!props.scroll)
    return null
  const here = screen()?.querySelector("#" + CSS.escape(props.scroll))
  return here || document.getElementById(props.scroll)
}

let listWatched = null, listResize = null, listChanges = null, screenChanges = null
function look() {
  hasDone.value = topLineDone() != null
  const element = list()
  if (element != listWatched) {
    unwatchList()
    listWatched = element
    if (element) {
      element.addEventListener("scroll", look, { passive : true })
      if (typeof ResizeObserver != "undefined") {
        listResize = new ResizeObserver(look)
        listResize.observe(element)
      }
      listChanges = new MutationObserver(look)
      listChanges.observe(element, { childList : true, subtree : true })
    }
  }
  if (!element || !visible(element)) {
    canScroll.value = false
    return
  }
  const room = element.scrollHeight - element.clientHeight
  canScroll.value = room > 8
  atTop.value = element.scrollTop <= 2
  atBottom.value = element.scrollTop >= room - 2
}
function unwatchList() {
  listWatched?.removeEventListener("scroll", look)
  listResize?.disconnect()
  listChanges?.disconnect()
  listWatched = listResize = listChanges = null
}

// (a board screen changes all the time: once a frame is enough)
let looking = false
function lookSoon() {
  if (looking)
    return
  looking = true
  requestAnimationFrame(() => { looking = false; look() })
}

if (eyeGaze) {
  onMounted(() => {
    look()
    // a screen shows and hides its parts (v-show), and a top line its Done
    const box = screen() || footer.value?.$el?.parentElement
    if (box) {
      screenChanges = new MutationObserver(lookSoon)
      screenChanges.observe(box, { attributes : true, attributeFilter : ["style", "class", "hidden"], childList : true, subtree : true })
    }
    window.addEventListener("resize", lookSoon)
  })
  onBeforeUnmount(() => {
    unwatchList()
    screenChanges?.disconnect()
    window.removeEventListener("resize", lookSoon)
  })
  watch(() => [props.trigger, props.scroll, props.elements?.length], () => nextTick(look))
}

</script>

<style scoped>

.button_count_1 {
  width : 50%;
  margin-left: 24%;
  margin-right: 24%;
  padding-left: 1%;
  padding-right : 1%;
}
.button_count_2 {
  width : 50%;
  padding-left: 0.5%;
  padding-right : 0.5%;
}

.button_count_3 {
  width : 33.2%;
  padding-left: 0.5%;
  padding-right : 0.5%;
}
.button_count_4 {
  width : 25%;
  padding-left: 0.5%;
  padding-right : 0.5%;
}

.button_count_5 {
  width : 20%;
  padding-left: 0.5%;
  padding-right : 0.5%;
}

.button_count_6 {
  width : 16.6%;
  padding-left: .5%;
  padding-right : .5%;
}
.button_count_7 {
  width : 14.2%;
  padding-left: 0.5%;
  padding-right : 0.5%;
}

/* EyeGaze Chess: the buttons share the width and fill the height */
.eg-toolbar {
  display: flex;
  align-items: stretch;
  padding: 4px 2px;
  box-sizing: border-box;
}
.eg-cell {
  flex: 1 1 0;
  min-width: 0;
  padding: 0 3px;
}
.eg-cell ion-button {
  width: 100%;
  height: 100%;
  font-size: 1.6em;
  --border-radius: 10px;
}
/* Up, Down and Done look different from the screen's own buttons */
.eg-cell ion-button.eg-extra {
  --background: #1b1b6b;
  --background-hover: #2a2a8f;
  --background-activated: #2a2a8f;
  --color: #fff;
}
.eg-icon {
  margin-right: 0.3em;
}

#speech_text {
  opacity: 50%;
  font-style: italic;
  text-align: right;
  margin-right : 20px;
}
 /* ion-footer {
    --background: lightgray;
    --color: #fff;
} */

</style>