<template>
  <ion-page id="whatsnew-page">
    <ion-content>
      <TopLine :style="styleTopline" :title="topLineTitle" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
      <ion-list id="whatsnew-list" :style="styleMiddle">
        <ion-item v-if="loaded && items.length == 0" class="text-message">
          <ion-label class="ion-text-wrap">{{ nothingText }}</ion-label>
        </ion-item>
        <ion-item v-for="item in items" :key="item.id" lines="full">
          <ion-label class="ion-text-wrap">
            <h2>
              <b>{{ item.title }}</b>
              <ion-badge v-if="newIds.includes(item.id)" color="danger" class="new-badge">{{ newText }}</ion-badge>
            </h2>
            <p class="date">{{ item.date }}</p>
            <p v-for="(paragraph, p) in paragraphs(item.text)" :key="p" class="paragraph">{{ paragraph }}</p>
            <p v-if="item.link">
              <a :href="item.link" target="_blank" rel="noopener">{{ item.linkText || item.link }}</a>
            </p>
          </ion-label>
        </ion-item>
        <!-- always here, news or not -->
        <ion-item button :href="SUBSTACK_URL" target="_blank" rel="noopener" detail="true">
          <ion-label class="ion-text-wrap">
            {{ substackText }}
            <p>henryfeldman.substack.com</p>
          </ion-label>
        </ion-item>
      </ion-list>
      <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
    </ion-content>
  </ion-page>
</template>

<script setup>
  // What's New: the announcements in news.json (composables/news.js), newest first;
  // the ones not seen before are marked New, and opening this screen marks them seen.
  // The Substack link is always at the bottom. Voice: "command news" (or "substack"), "command done".

  import { IonPage, IonContent, IonList, IonItem, IonLabel, IonBadge } from '@ionic/vue'
  import { ref, watch, computed } from 'vue'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import { useConnectionStore } from '@/stores/connectionStore'
  import { useWindowSizeStore } from '@/stores/windowSizeStore'
  import { translateEnglishWords, translatePhrase } from '@/composables/translation'
  import { newsInLanguage, readNews, unseenNews, markNewsSeen, SUBSTACK_URL } from '@/composables/news.js'
  import { menuToReturnTo } from '@/composables/menuReturn.js'
  import { buildStyleToolbar, buildStyleTopline, buildStyleMiddle, availableWidthHeight, scrollElement } from '@/composables/screenSize'

  const emit = defineEmits(['where-next', 'word-list', 'mic-is-muted'])
  const props = defineProps({
    wordsSaid : { type : String, default : "" },
    wordsSaidTrigger : { type : Number, default : 0 }
  })

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()
  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  emit("mic-is-muted", microphoneIsMuted.value)

  const topLineTitle = translatePhrase("What's New")
  const nothingText = translatePhrase("No news right now.")
  const newText = translateEnglishWords("New")
  const substackText = translatePhrase("Henry Feldman on Substack: news about Verbal Chess")

  const WORDS = "command done mute listen substack news ignore scroll up down"
  emit("word-list", WORDS)

  const TOOLBAR_SUBSTACK = 0
  // "Substack Archive" (Henry, Dec 30): the button opens the list of everything posted there
  const toolbarElements = [{ index : TOOLBAR_SUBSTACK, label : translatePhrase("Substack Archive"), disabled : false }]
  const toolbarTrigger = ref(0)

  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  // marked New: the ones not seen when this screen opened
  const loaded = ref(false)
  const newIds = ref([])
  const items = computed(newsInLanguage)
  readNews().then(() => {
    newIds.value = unseenNews().map((item) => item.id)
    markNewsSeen()
    loaded.value = true
  })

  function paragraphs(text) {
    return (text || "").split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p != "")
  }

  function openSubstack() {
    window.open(SUBSTACK_URL, "_blank", "noopener")
  }

  function toolbarClick(index) {
    if (index == TOOLBAR_SUBSTACK)
      window.open(SUBSTACK_URL + "/archive", "_blank", "noopener")
  }

  function setMuted(muted) {
    microphoneIsMuted.value = muted
    emit("mic-is-muted", muted)
    connectionStore.setMicrophoneIsMuted(muted)
  }

  function toplineClick(what) {
    if (what == "done") emit("where-next", menuToReturnTo("/whatsnew", "/"))      // (opened from Preferences: back there)
    else if (what == "microphone") setMuted(!microphoneIsMuted.value)
  }

  watch(() => props.wordsSaidTrigger, () => {
    const words = props.wordsSaid.toLowerCase().split(" ")
    const at = words.indexOf("command")
    if (at < 0)
      return
    const said = words.slice(at + 1)
    if (said.includes("done")) emit("where-next", menuToReturnTo("/whatsnew", "/"))
    // (no speech model has "substack": "news", from its line, works too)
    else if (said.includes("substack") || said.includes("news")) openSubstack()
    else if (said.includes("mute")) setMuted(true)
    else if (said.includes("scroll")) scrollElement("whatsnew-list", said.includes("up") ? "up" : "down")
    else if (said.includes("listen")) setMuted(false)
  })
</script>

<style scoped>
  .date {
    font-size : 0.85em;
  }
  .paragraph {
    margin-top : 0.5em;
    white-space : normal;
    color : var(--ion-text-color);
  }
  .new-badge {
    margin-left : 0.5em;
    vertical-align : middle;
  }
</style>
