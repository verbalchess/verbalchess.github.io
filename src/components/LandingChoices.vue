<template>
  <!-- the ways to use the program, all equal: Android, iOS, web (Henry, Dec 25) -->
  <div class="choices" :class="{ 'on-black' : onBlack }">
    <div class="where">{{ translatePhrase("Use it where you want: Android, iOS, web") }}</div>
    <div class="note">{{ translatePhrase("Free, by voice or touch, in six languages") }}</div>
    <div class="row">
      <ion-button shape="round" size="small" @click="emit('choose','android')">
        <ion-icon :icon="logoGooglePlaystore" aria-hidden="true"></ion-icon>&nbsp;{{ translatePhrase("Download For Android") }}
      </ion-button>
      <ion-button shape="round" size="small" @click="emit('choose','ios')">
        <ion-icon :icon="logoApple" aria-hidden="true"></ion-icon>&nbsp;{{ translatePhrase("Download For IOS") }}
      </ion-button>
    </div>
    <div class="note">{{ translatePhrase("On the web, start right here:") }}</div>
    <div class="row">
      <ion-button shape="round" size="small" @click="emit('choose','voice')">
        <ion-icon :icon="micOutline" aria-hidden="true"></ion-icon>&nbsp;{{ translatePhrase("Play with Voice") }}
      </ion-button>
      <ion-button shape="round" size="small" @click="emit('choose','touch')">
        <ion-icon :icon="handLeftOutline" aria-hidden="true"></ion-icon>&nbsp;{{ translatePhrase("Touch Only - Like ChessVis") }}
      </ion-button>
    </div>
    <div class="note">{{ translatePhrase("You can switch any time: Use Voice, under Preferences.") }}</div>
  </div>
</template>

<script setup>
  import { IonButton, IonIcon } from '@ionic/vue'
  import { logoGooglePlaystore, logoApple, micOutline, handLeftOutline } from 'ionicons/icons'
  import { translatePhrase } from '@/composables/translation'

  defineProps({ onBlack : { type : Boolean, default : false } })
  const emit = defineEmits(['choose'])
</script>

<style scoped>
.choices { text-align: center; color: black; padding: 4px 10px 18px; }
.on-black { color: white; }
.where { text-wrap: balance; font-family: Times New Roman; font-size: 22px; font-weight: bold; margin-top: 10px; }
.note { font-size: 14px; font-style: italic; margin: 6px 0; }
.row { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 8px 0 12px; }
ion-button { --background: #AE8968; height: 41px; --padding-top: 8px; --padding-bottom: 8px; margin: 0; }
</style>
