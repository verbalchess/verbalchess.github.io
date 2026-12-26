<template>
  <TopLine :style="styleTopline" :title="props.descriptionHeading" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
  <!-- EyeGaze Chess (eg-list): each choice is a big block, and the toolbar has Up and Down -->
  <ion-list id="single-option" :style="styleMiddle" :class="{ 'eg-list' : eyeGaze }">

     <ion-radio-group :value="selectedItem" @ionChange="onClick($event)" >
      <div class="option-grid">
      <div v-for="(item,i) in props.displayArray" :key="item.radio">
      <ion-radio :value="item.radio" :aria-label="item.radio" label-placement="end" :justify="eyeGaze ? 'start' : undefined" class="custom-radio-item">
        <!-- optional picture after each label (e.g. board colors): the
             screen using this passes a "preview" slot; without one, just the label -->
        <span v-if="$slots.preview" class="option-with-preview">
          <span class="ion-text-wrap">{{ item.name }}</span>
          <slot name="preview" :item="item" />
        </span>
        <span v-else class="ion-text-wrap">{{ item.name }}</span>
      </ion-radio>
      </div>
      </div>
    </ion-radio-group>
  </ion-list>
  <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" scroll="single-option" @toolbar-click="toolbarClick" />

</template>

<script setup>

  import { IonPage, IonContent,IonList,IonItem,IonLabel , IonRadio,IonRadioGroup } from '@ionic/vue';
  import TopLine from '@/components/TopLine.vue'

  import { computed } from "@vue/reactivity"
  import { useConnectionStore } from '@/stores/connectionStore';
  import { useWindowSizeStore } from '@/stores/windowSizeStore';

  import ToolBar from '@/components/ToolBar.vue'
  import { parseWordsSaid , parseGeneralWordsSaid } from '@/composables/wordlistSupport.js'

  import { buildStyleToolbar, buildStyleTopline,buildStyleMiddle,availableWidthHeight, scrollElement,
    calculateChessBoardRect, isScreenPortraitOrientation } from '@/composables/screenSize'

  import { ref, watch, onMounted } from 'vue'
import { translateEnglishWords } from '@/composables/translation';
  import { isEyeGaze } from '@/composables/eyegaze.js'

  const eyeGaze = isEyeGaze()

  const connectionStore = useConnectionStore()
  const windowSizeStore = useWindowSizeStore()

  const isDark = ref(connectionStore.getDarkmode != "light")

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)
  //console.log("is muted in SINGLE options",microphoneIsMuted.value)

  const hasChanges = ref(false)

  const props = defineProps({
    descriptionHeading : {
      type : String,
      default : "GENERIC"
    },
    displayArray : {
      type : Array,
      default : []
    },
    initialSelected : {
      type : String,
      default : "id0"
    },
    wordsSpoken : String,
    wordsSpokenTrigger : Number

  })

  const emit = defineEmits(['item-selected','toolbar-click'])

  const selectedItem = ref(props.initialSelected)

  var displayWordsArray = []
  for (var i=0; i < props.displayArray.length; i++)
    displayWordsArray.push(props.displayArray[i].words)

  const selectedId = ref("")
  var scrollTop = 0
 
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))
  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))

  const TOOLBAR_EXPLAIN = 0

  const toolbarElements = ref([
    { index : TOOLBAR_EXPLAIN, label : translateEnglishWords("Explain") ,disabled : false}
  ])

  const toolbarTrigger = ref(0)

  const descriptionHeading = ref("Blah")
  const topLineTitle = ref(translateEnglishWords("Options"))

  const initialSelected = computed({ get() { return props.initialSelected }})
  const wordsSpoken = computed({ get() { return props.wordsSpoken } })
  const wordsSpokenTrigger = computed({ get() { return props.wordsSpokenTrigger } })

  //const scroll = computed({ get() { return props.scroll } })

  //console.log("props display array",props.displayArray)

  watch(wordsSpokenTrigger, (newVal,oldVal) => {
    //console.log('*********** words spoken changed',props.wordsSpoken)
    processWords(props.wordsSpoken)
  })

  watch(() => windowSizeStore.getWindowSize, () => {
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
  })

  function toplineClick(whatClicked) {
    switch (whatClicked) {
      case "done" :
        //processWords("command done")
        emit("toolbar-click","done")
        break;
      case "microphone" :
        microphoneIsMuted.value = !microphoneIsMuted.value 
        connectionStore.setMicrophoneIsMuted(microphoneIsMuted.value)
        emit("toolbar-click",microphoneIsMuted.value ? "mute" : "listen")
        break
    }
  }

  function toolbarClick(arrayIndex) {
    //console.log("toolbar click and show state ",arrayIndex)
    switch (arrayIndex) {
      case TOOLBAR_EXPLAIN :
        emit("toolbar-click","explain")
        break
    }
  }

  function onClick(event) {
    //console.log("generic item click",event)
    for (var i=0; i < props.displayArray.length; i++)
      if (event.detail.value == props.displayArray[i].radio) {
        selectedItem.value = props.displayArray[i].radio
        //console.log(" selected index ",i)
        emit('item-selected',i)
        break
      }
  }

  function processWords(text) {
    //console.log("string ",text)
  
    const words = text.split(" ")

    //console.log("words",words,words.length)

    if (words.length == 0)
        return (-1);

    const command = parseGeneralWordsSaid(text,displayWordsArray)
    //console.log("****** command for single option",text,displayWordsArray,command)
  
    switch (command[0]) {
      case "mute" :
        if (microphoneIsMuted.value == true)
          break
        microphoneIsMuted.value = true 
        connectionStore.setMicrophoneIsMuted(microphoneIsMuted.value)
        emit("toolbar-click","mute")
        break
      case "listen" :
        if (microphoneIsMuted.value == false)
          break
        microphoneIsMuted.value = false 
        connectionStore.setMicrophoneIsMuted(microphoneIsMuted.value)
        emit("toolbar-click","listen")
        break
      case "choice" :
        //const databaseValue = props.displayArray[command[1]].value
        //console.log("**** SINGLE VALUE SELECTED -> ",databaseValue)
        //console.log("single voice choice index",command[1])
        emit('item-selected',command[1])
        selectedItem.value = props.displayArray[command[1]].radio
        break
      case "done" :
        //console.log("***** DONE WITH SINGLE CHOICE")
        emit("toolbar-click","done")
        break
      case "explain" :
        emit("toolbar-click","explain")
        break
      case "scroll" :
        scrollElement("single-option",command[1])
        break
    }
  }


</script>

<style scoped>

/*
https://stackoverflow.com/questions/10980822/scrollbar-without-fixed-height-dynamic-height-with-scrollbar
*/

/*
    https://getbootstrap.com/docs/5.0/forms/checks-radios/
*/

.custom-radio-item {
  margin-bottom: 10px; /* Add 10px of space below each item */
}

/* EyeGaze Chess: big blocks to look at, two across on a monitor; the one chosen has a gold edge */
.eg-list .option-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 520px), 1fr));
  gap: 12px;
  padding: 10px;
}
.eg-list .custom-radio-item {
  display: block;
  width: 100%;
  min-height: 100px;
  margin: 0;
  padding: 10px 22px;
  box-sizing: border-box;
  border-radius: 12px;
  background: #1b1b6b;
  color: #fff;
  font-size: 1.5em;
  --color: #fff;
  --color-checked: #f5c542;
}
.eg-list .custom-radio-item::part(container) {
  width: 30px;
  height: 30px;
}
.eg-list .custom-radio-item::part(label) {
  margin-left: 18px;
}
.eg-list .custom-radio-item:hover {
  filter: brightness(1.35);
}
.eg-list .custom-radio-item.radio-checked {
  box-shadow: inset 0 0 0 4px #f5c542;
}

/* label first, then the preview; previews line up in one column */
.option-with-preview {
  display: inline-flex;
  align-items: center;
  gap: 1em;
}
.option-with-preview > .ion-text-wrap {
  min-width: 11em;
}
</style>
