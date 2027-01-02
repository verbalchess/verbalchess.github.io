<template>
  <ion-page id="stayintouch-page">
    <ion-content>

      <div v-if="showState == SHOW_EXPLAINTOUR">
          <ExplainTour :screen="explainTourScreen"
                  :wordsSpoken="explainTourWordsSpoken"
                  :wordsSpokenTrigger="explainTourWordsSpokenTrigger"
                @toolbar-click="explainTourToolbarClick" />
      </div>

      <div v-show="showState == SHOW_MENU">
        <TopLine :style="styleTopline" :title="translatePhrase('Stay in Touch')" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>

        <!-- voice off: tiles to tap; voice on: the list -->
        <MenuTiles tone="teal" remember="stayintouch" fit v-if="tiles" id="stayintouch-menu" :style="styleMiddle" :split="false" :items="items"
                   @pick="(i) => open(items[i].go)" />
        <ion-list v-else id="stayintouch-menu" :style="styleMiddle">
          <ion-item v-for="item in items" :key="item.go">
            <ion-label @click="open(item.go)">
              {{ item.label }}
              <p>{{ item.sub }}</p>
            </ion-label>
          </ion-item>
        </ion-list>
        <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
  // Stay in Touch (Preferences, V4): Henry's newsletter on Substack (where every
  // new feature is announced), the Verbal Chess team on Lichess, and email
  // straight to Henry. Each opens outside the
  // app. By voice: "command lichess", "command newsletter", "command email".

  import { IonPage, IonContent, IonList, IonItem, IonLabel } from '@ionic/vue'
  import { computed } from "@vue/reactivity"
  import { ref, watch } from 'vue'
  import ExplainTour from '@/components/ExplainTour.vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import MenuTiles from '@/components/MenuTiles.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { parseWordsSaid } from '@/composables/wordlistSupport.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation.js'

  const TEAM_URL = "https://lichess.org/team/verbalchess"
  const NEWSLETTER_URL = "https://henryfeldman.substack.com"
  const EMAIL = "henry@chessvis.com"

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 },
  })
  const wordsSaidTrigger = computed({ get() { return props.wordsSaidTrigger } })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()

  // the same choices as tiles (voice off)
  const tiles = connectionStore.getUseVoice == "no"

  // the newsletter first: every new feature is announced there
  const items = [
    { label : translatePhrase("Newsletter on Substack"), sub : translatePhrase("I post every new feature here"),
      external : translatePhrase("Opens in your browser"), go : "newsletter" },
    { label : translatePhrase("Lichess Team"), sub : translatePhrase("Tournaments, questions and news"),
      external : translatePhrase("Opens in your browser"), go : "lichess" },
    { label : translatePhrase("Email Directly"), sub : EMAIL, go : "email" },
  ]

  const wordlistMenu = "command lichess newsletter email explain ignore done mute listen scroll down up"
  const wordlist = ref(wordlistMenu)
  emit("word-list", wordlist.value)

  const explainTourWordsSpoken = ref("")
  const explainTourScreen = ref("")
  const explainTourWordsSpokenTrigger = ref(0)

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const SHOW_MENU = 0
  const SHOW_EXPLAINTOUR = 1
  const showState = ref(SHOW_MENU)

  const toolbarElements = ref([
    { index : 0, label : translateEnglishWords("Explain"), disabled : false }
  ])
  const toolbarTrigger = ref(0)

  watch(wordsSaidTrigger, () => processWords(props.wordsSaid))

  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  function open(which) {
    switch (which) {
      case "lichess" :
        window.open(TEAM_URL, "_blank", "noopener")
        break
      case "newsletter" :
        window.open(NEWSLETTER_URL, "_blank", "noopener")
        break
      case "email" :
        // the device's email app, with a new message to Henry
        window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Verbal Chess")
        break
    }
  }

  // START Explain Tour Routines

  function explainTourInitialize(page) {
    showState.value = SHOW_EXPLAINTOUR
    explainTourScreen.value = page
    wordlist.value = connectionStore.getExplainTourWords
    emit("word-list", wordlist.value)
  }

  function explainTourToolbarClick(whatClicked) {
    switch (whatClicked) {
      case "mute" :
      case "listen" :
        setMuted(whatClicked == "mute")
        break
      case "done" :
        showState.value = SHOW_MENU
        wordlist.value = wordlistMenu
        emit("word-list", wordlist.value)
        break
    }
  }

  // END Explain Tour Routines

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(whatClicked) {
    switch (whatClicked) {
      case "done" :
        processWords("command done")
        break
      case "microphone" :
        setMuted(!microphoneIsMuted.value)
        break
    }
  }

  function toolbarClick() {
    processWords("command explain")
  }

  function processWords(text) {
    if (showState.value == SHOW_EXPLAINTOUR) {
      explainTourWordsSpoken.value = text
      explainTourWordsSpokenTrigger.value++
      return
    }
    const [command, option] = parseWordsSaid(text, parseMenuCommands)
    switch (command) {
      case "scroll" :
        scrollElement("stayintouch-menu", option)
        break
      case "explain" :
        explainTourInitialize("stay_in_touch")
        break
      case "mute" :
      case "listen" :
        setMuted(command == "mute")
        break
      case "lichess" :
      case "newsletter" :
      case "email" :
        open(command)
        break
      case "done" :
        emit("where-next", "/accountmenu")      // back to Preferences
        break
    }
  }

  function parseMenuCommands(words, currentWordIndex) {
    for (let i = currentWordIndex; i < words.length; i++) {
      const word = words[i], next = words[i + 1]
      if (["ignore", "explain", "done", "mute", "listen", "lichess", "newsletter", "email"].includes(word))
        return [word, ""]
      if (word == "scroll" && (next == "up" || next == "down"))
        return ["scroll", next]
    }
    return ["ignore", ""]
  }
</script>

<style scoped>
ion-label {
  cursor: pointer;
}
</style>
