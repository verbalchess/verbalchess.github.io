<template>

  <ion-page id="landing2-page">
    <ion-content :key="menuTrigger">

    <div v-if="fromMainPage">
      <TopLine :style="styleTopline" :title="titleString" :microphoneIsMuted="microphoneIsMuted" @topline-click="toplineClick"/>
    </div>
    <div v-if="!fromMainPage">
      <!-- <ion-header :style="styleTopline"> -->
      <div :style="styleTopline">
        <ion-toolbar >
          <ion-title @click="onClick('home')">Verbal Chess</ion-title>
          <ion-buttons slot="end">
            <div v-show="isWide">
              <ion-button @click="onClick('home')">
                {{ homeString }}
              </ion-button>
            </div>
            <ion-button @click="onClick('features')">
              {{ featureString }}
            </ion-button>
            <ion-button @click="onClick('videos')">
              {{ videoString }}
            </ion-button>
            <div v-show="isWide">
              <ion-button @click="onClick('chessvis')">
                Chessvis
              </ion-button>
            </div>
            <div v-if="!fromMainPage">
              <ion-item class="ion-text-wrapper">
                <ion-icon :icon="globeOutline"></ion-icon>
                <ion-select
                  :value="languageInUse"
                  justify="start"
                  @ionChange="handleChange($event,'language')"
                  @ionCancel="handleCancel()"
                  @ionDismiss="handleDismiss()">
                  <div v-for="item in languages">
                    <ion-select-option :value="item.radio">{{ item.radio }}</ion-select-option>
                  </div>
                </ion-select>
              </ion-item>
            </div>
          </ion-buttons>
        </ion-toolbar>
      </div>
      <!-- </ion-header> -->
    </div>

   <div :style="styleMiddleToUse" id="scroll_point">

    <div class="hero" id="home">

      <!-- WIDE -->

      <div v-show="isWide">
        <div class="big_font section_padding_top">
          {{ heroHeading }}
        </div>
        <div class="small_font small_font_extra_margin">
          {{ heroSubheading }}
        </div>
        <div class="small_font hero_free">{{ heroFree }}</div>
        <!-- the way in: with voice, or touch only (from the main menu: back) -->
        <LandingChoices v-if="!fromMainPage && newApps" :key="languageInUse" @choose="onClick" />
        <div v-else-if="!fromMainPage" class="start-buttons">
          <ion-button shape="round" size="small" class="tall-button" @click="onClick('voice')">
            <ion-icon :icon="micOutline"></ion-icon>
            {{ playWithVoice }}
          </ion-button>
          <ion-button shape="round" size="small" class="tall-button" @click="onClick('touch')">
            <ion-icon :icon="handLeftOutline"></ion-icon>
            {{ touchOnly }}
          </ion-button>
          <ion-label class="install-hint">
            {{ switchLater }}<br>{{ installableWeb }}
          </ion-label>
        </div>
        <div v-else class="start-buttons">
          <ion-button shape="round" size="small" class="tall-button" @click="onClick('back')">
            <ion-icon :icon="arrowBackOutline"></ion-icon>
            {{ goBack }}
          </ion-button>
        </div>
        <!-- the Android and iOS apps, which many people look for; the note recommends this version -->
        <div v-if="!fromMainPage && !newApps" class="store-links">
          <div class="store-buttons">
            <ion-button shape="round" size="small" class="tall-button" @click="onClick('android')">
              <ion-icon :icon="downloadOutline"></ion-icon>
              {{ downloadAndroid }}
            </ion-button>
            <ion-button shape="round" size="small" class="tall-button" @click="onClick('ios')">
              <ion-icon :icon="downloadOutline"></ion-icon>
              {{ downloadIOS }}
            </ion-button>
          </div>
          <ion-label class="install-hint">{{ recommendWeb }}</ion-label>
        </div>
        <img alt="whimsy on the chessboard" src="/img/landing_page/all_pieces.jpg" />
      </div>

      <!-- NARROW -->

      <div v-show="!isWide">
        <div class="big_font_small_screen section_padding_top">
          {{ heroHeading }}
        </div>
        <div class="smaller_font small_font_extra_margin">
          {{ heroSubheading }}
        </div>
        <div class="smaller_font hero_free">{{ heroFree }}</div>
        
        <!-- the way in: with voice, or touch only (from the main menu: back) -->
        <LandingChoices v-if="!fromMainPage && newApps" :key="languageInUse" @choose="onClick" />
        <div v-else-if="!fromMainPage" class="start-buttons">
          <ion-button shape="round" size="small" class="smaller_font tall-button" @click="onClick('voice')">
            <ion-icon :icon="micOutline"></ion-icon>
            {{ playWithVoice }}
          </ion-button>
          <ion-button shape="round" size="small" class="smaller_font tall-button" @click="onClick('touch')">
            <ion-icon :icon="handLeftOutline"></ion-icon>
            {{ touchOnly }}
          </ion-button>
          <ion-label class="install-hint">
            {{ switchLater }}<br>{{ installableWeb }}
          </ion-label>
        </div>
        <div v-else class="start-buttons">
          <ion-button shape="round" size="small" class="smaller_font tall-button" @click="onClick('back')">
            <ion-icon :icon="arrowBackOutline"></ion-icon>
            {{ goBack }}
          </ion-button>
        </div>
        <div v-if="!fromMainPage && !newApps" class="store-links">
          <div class="store-buttons">
            <ion-button shape="round" size="small" class="smaller_font tall-button" @click="onClick('android')">
              <ion-icon :icon="downloadOutline"></ion-icon>
              {{ downloadAndroid }}
            </ion-button>
            <ion-button shape="round" size="small" class="smaller_font tall-button" @click="onClick('ios')">
              <ion-icon :icon="downloadOutline"></ion-icon>
              {{ downloadIOS }}
            </ion-button>
          </div>
          <ion-label class="install-hint">{{ recommendWeb }}</ion-label>
        </div>
        <img alt="whimsy on the chessboard" src="/img/landing_page/all_pieces.jpg" />
      </div>
    </div>

    <!-- free, no ads, no registration, open source: said first, right under the top of the page
         (Henry, Dec 27: play it up), and then "And it has": every part of the program -->
    <div id="features" class="white_background">
      <div :class="isWide ? 'big_font' : 'big_font_small_screen'" class="text_centered section_padding_top">{{ factsHeading }}</div>
      <div class="feature_cards fact_cards">
        <div class="feature_card fact_card" v-for="fact in facts" :key="fact[0]">
          <div class="medium_font stacked_item_heading_spacing">{{ fact[0] }}</div>
          <div class="small_font">{{ fact[1] }}</div>
        </div>
      </div>
      <!-- why it is free, in Henry's own words (Dec 27), right under the claims, where the question comes up -->
      <div class="why_free">
        <div class="medium_font stacked_item_heading_spacing">{{ whyFreeHeading }}</div>
        <p class="small_font" v-for="para in whyFree" :key="para">{{ para }}</p>
        <div class="small_font why_free_signed">Henry Feldman · <a href="mailto:henry@chessvis.com">henry@chessvis.com</a></div>
      </div>
    </div>

    <!-- What you can do with Verbal Chess: every part of the program, as cards (Dec 27: the page had
         only the three ways to play, from before Learn, Puzzles, Openings and Visualization came in).
         One block for wide and narrow screens. -->
    <div class="white_background">
      <div :class="isWide ? 'big_font' : 'big_font_small_screen'" class="text_centered section_padding_top">{{ whatYouCanDoHeading }}</div>
      <div class="small_font text_centered wide_margin">{{ whatYouCanDoSubHeading }}</div>
      <div class="feature_cards">
        <div class="feature_card" v-for="card in whatYouCanDo" :key="card[0]">
          <div class="medium_font stacked_item_heading_spacing">{{ card[0] }}</div>
          <div class="small_font">{{ card[1] }}</div>
        </div>
      </div>
    </div>

    <!-- Play While Doing Other Things -->

    <div class="dark_tan_background">

      <!-- WIDE -->

      <div v-show="isWide">
        <ion-grid>
          <ion-row>
            <ion-col>
              <img alt="chess king on the beach" src="/img/landing_page/cropped_chess_king_kneading_dough_5_second_movie.gif" />
            </ion-col>
            <ion-col>
              <div class="big_font">
                {{ chessForAllHeading }}
              </div>
              <div class="small_font">
                {{ chessForAllSubheading }}
              </div>
                <div class="small_font">
                <ul>
                  <li>{{ chessForAllDetail1 }}</li>
                  <li>{{ chessForAllDetail2 }}</li>
                  <li>{{ chessForAllDetail3 }}</li>
                  <li>{{ chessForAllDetail4 }}</li>
                </ul>
              </div>
              <div class="big_font margin_between_video_rows">
                {{ playWhileHeading }}
              </div>
              <div class="small_font">
                {{ playWhileItem1 }}
              </div>
             
              <div class="small_font">
                <ul>
                  <li>{{ playWhileLi1 }}</li>
                  <li>{{ playWhileLi2 }}</li>
                  <li>{{ playWhileLi3 }}</li>
                  <li>{{ playWhileLi4 }}</li>
                </ul>
              </div>
            </ion-col>
          </ion-row>

        </ion-grid>
      </div>

      <!-- NARROW -->

      <div v-show="!isWide" class="not_wide_margins">
         <div class="big_font_small_screen text_centered">
          {{ chessForAllHeading }}
        </div>
        <div class="smaller_font">
          {{ chessForAllSubheading }}
        </div>
          <div class="smaller_font">
          <ul>
            <li>{{ chessForAllDetail1 }}</li>
            <li>{{ chessForAllDetail2 }}</li>
            <li>{{ chessForAllDetail3 }}</li>
            <li>{{ chessForAllDetail4 }}</li>
          </ul>
        </div>
        <div class="big_font_small_screen text_centered">
          {{ playWhileHeading }}
        </div>
        <div class="smaller_font">
          {{ playWhileItem1 }}
        </div>
        <div class="smaller_font">
          <ul class="list_smaller_screen">
            <li>{{ playWhileLi1 }}</li>
            <li>{{ playWhileLi2 }}</li>
            <li>{{ playWhileLi3 }}</li>
            <li>{{ playWhileLi4 }}</li>
          </ul>
        </div>

        <div class="text_centered">
              <img width="250" height="350" alt="chess king on the beach" src="/img/landing_page/cropped_chess_king_kneading_dough_5_second_movie.gif" />
        </div>
      </div>
    </div>

    <!-- Chess for Everyone, Kneading Bread -->

    <!-- <div class="dark_tan_background"> -->

      <!-- WIDE -->

      <!-- <div v-show="isWide">
        <ion-grid>
          <ion-row>
            <ion-col>
              <div class="big_font big_font_extra_margin_top">
                {{ chessForAllHeading }}
              </div>
              <div class="small_font">
                {{ chessForAllSubheading }}
              </div>
              <div class="small_font list_smaller_screen">
                <ul>
                  <li>{{ chessForAllDetail1 }}</li>
                  <li>{{ chessForAllDetail2 }}</li>
                  <li>{{ chessForAllDetail3 }}</li>
                  <li>{{ chessForAllDetail4 }}</li>
                </ul>
              </div>
            </ion-col>
            <ion-col>
              <img alt="chess king kneading bread" src="/img/landing_page/chess king kneeding dough.png" />
            </ion-col>
          </ion-row>

        </ion-grid>
      </div> -->

      <!-- NARROW -->

      <!-- <div v-show="!isWide" class="litte_left_right_margin">
        <div class="big_font_small_screen text_centered">
          {{ chessForAllHeading }}
        </div>
        <div class="smaller_font">
          {{ chessForAllSubheading }}
        </div>
        <div class="smaller_font">
          <ul>
            <li>{{ chessForAllDetail1 }}</li>
            <li>{{ chessForAllDetail2 }}</li>
            <li>{{ chessForAllDetail3 }}</li>
            <li>{{ chessForAllDetail4 }}</li>
          </ul>
        </div>
        <div class="text_centered border_rounded litte_extra_top_bottom">
          <img class="border_rounded" width="200" height="200" alt="chess king kneading bread" src="/img/landing_page/chess king kneeding dough.png" />
        </div>
      </div>
    </div> -->

    <!-- see verbal chess in action -->
    <div id="videos" class="dark_tan_background">
      <div class="big_font text_centered section_padding_top">
        {{ inActionHeading }}
      </div>
      <div class="smaller_font text_centered wide_margin">
        {{ inActionSubheading }}
      </div>
      <ion-grid>
        <ion-row class="ion-justify-content-center">
           <ion-col>
            <div class="text_centered">
              <video class="video_frame" controls poster="/img/landing_page/chess_king_on_beach.gif">
                <source src="https://www.verbalchess.fun/commands.mp4"></source>
              </video>
            </div>
            <div class="medium_font text_centered">
              {{ inActionNavigateHeading }}
            </div>
            <div class="smaller_font text_centered wide_margin">
              {{ inActionNavigateSubheading }}
            </div>

          </ion-col>
          <ion-col>
            <div class="text_centered xc">
              <video class="video_frame" controls poster="/img/landing_page/treadmill.png">
                <source src="https://www.verbalchess.fun/treadmill.mp4"></source>
              </video>
            </div>
            <div class="medium_font text_centered">
              {{ inActionPlayHeading }}
            </div>
            <div class="smaller_font text_centered wide_margin">
              {{ inActionPlaySubheading }}
            </div>
          </ion-col>
        </ion-row>
          <ion-row class="ion-justify-content-center margin_between_video_rows">
           <ion-col>
            <div class="text_centered">
              <video class="video_frame" controls poster="/img/landing_page/chess_king_at_the_club_with_drink_and_cigar.png">
                <source src="https://www.verbalchess.fun/lichess.mp4"></source>
              </video>
            </div>
            <div class="medium_font text_centered">
              {{ inActionPlayWorldHeading }}
            </div>
            <div class="smaller_font text_centered wide_margin">
              {{ inActionPlayWorldSubheading }}
            </div>

          </ion-col>
          <ion-col>
            <div class="text_centered xc">
              <video class="video_frame" controls poster="/img/landing_page/chess king sitting in throne with blindfold_on_holding_tablet.png">
                <source src="https://www.verbalchess.fun/blindfold.mp4"></source>
              </video>
            </div>
            <div class="medium_font text_centered">
              {{ inActionBlindfoldHeading }}
            </div>
            <div class="smaller_font text_centered wide_margin">
              {{ inActionBlindfoldSubheading }}
            </div>
          </ion-col>
        </ion-row>
      </ion-grid>
    </div>

     <!-- blindfold training: the five stepping stones and where they are (Henry, Dec 27:
          "We need to talk this up!"). One block for wide and narrow screens. -->
    <div class="blindfold_section">
      <div :class="isWide ? 'big_font' : 'big_font_small_screen'" class="text_centered section_padding_top">{{ blindfold.heading }}</div>
      <div class="small_font text_centered wide_margin">{{ blindfold.intro }}</div>
      <div class="blindfold_columns">
        <div class="blindfold_column">
          <div class="medium_font">{{ blindfold.stepsTitle }}</div>
          <ol>
            <li v-for="step in blindfold.steps" :key="step[0]"><b>{{ step[0] }}.</b> {{ step[1] }}</li>
          </ol>
        </div>
        <div class="blindfold_column">
          <div class="medium_font">{{ blindfold.waysTitle }}</div>
          <ul>
            <li v-for="way in blindfold.ways" :key="way">{{ way }}</li>
          </ul>
        </div>
      </div>
      <div class="small_font text_centered wide_margin">{{ blindfold.lost }} {{ blindfold.voice }}</div>
    </div>

     <!-- why verbal chess is unique -->

    <div class="very_light_background">

      <!-- WIDE -->

      <div v-show="isWide">
        <div class="big_font text_centered section_padding_top">
          {{ whyUniqueHeading }}
        </div>
        <div class="small_font text_centered wide_margin">
          {{ whyUniqueSubheading }}
        </div>
        <ion-grid>
          <ion-row>
            <ion-col>
              <img alt="hands-free gameplay" src="/img/landing_page/hands_free_gameplay.png" />
            </ion-col>
            <ion-col>
              <img alt="hands-free gameplay" src="/img/landing_page/accessibility.png" />
            </ion-col>
              <ion-col>
              <img alt="hands-free gameplay" src="/img/landing_page/full_menu_control.png" />
            </ion-col>
          </ion-row>
        </ion-grid>
      </div>

      <!-- NARROW -->

      <div v-show="!isWide" class="text_centered">
        <div class="big_font_small_screen text_centered section_padding_top">
          {{ whyUniqueHeading }}
        </div>
        <div class="smaller_font text_centered wide_margin">
          {{ whyUniqueSubheading }}
        </div>
          <img width="250" alt="hands-free gameplay" src="/img/landing_page/hands_free_gameplay.png" />
          <img width="250" alt="hands-free gameplay" src="/img/landing_page/accessibility.png" />
          <img width="250" alt="hands-free gameplay" src="/img/landing_page/full_menu_control.png" />
      </div>

    </div>
   
    <!-- experience verbal chess anywhere -- REMOVED -->

    <!-- <div class="dark_tan_background">

      *** WIDE ***

      <div v-show="isWide">
        <div class="big_font text_centered section_padding_top">
          {{ experienceHeading }}
        </div>
        <div class="small_font text_centered wide_margin">
          {{ experienceSubheading }}
        </div>
        <ion-grid>
          <ion-row>
            <ion-col>
              <img alt="hands-free gameplay" src="/img/landing_page/web_version.png" />
            </ion-col>
            <ion-col>
              <img alt="hands-free gameplay" src="/img/landing_page/mobile_version.png" />
            </ion-col>
          </ion-row>

        </ion-grid>
      </div>

      *** NARROW ***

      <div v-show="!isWide" class="text_centered">
        <div class="big_font_small_screen text_centered section_padding_top">
          {{ experienceHeading }}
        </div>
        <div class="smaller_font text_centered wide_margin">
          {{ experienceSubheading }}
        </div>
        <img width="250"  alt="hands-free gameplay" src="/img/landing_page/web_version.png" />
        <img width="250" alt="hands-free gameplay" src="/img/landing_page/mobile_version.png" />
      </div>

    </div> -->

    <!-- last bit -->

    <div class="black_background text_centered">
      <div class="medium_font ready_to_play_extra_margin">
        {{  readyToPlay }}
      </div>

      <!-- WIDE -->

      <div v-show="isWide">
        <!-- the way in: with voice, or touch only (from the main menu: back) -->
        <LandingChoices v-if="!fromMainPage && newApps" :key="languageInUse" onBlack @choose="onClick" />
        <div v-else-if="!fromMainPage" class="start-buttons">
          <ion-button shape="round" size="small" class="tall-button" @click="onClick('voice')">
            <ion-icon :icon="micOutline"></ion-icon>
            {{ playWithVoice }}
          </ion-button>
          <ion-button shape="round" size="small" class="tall-button" @click="onClick('touch')">
            <ion-icon :icon="handLeftOutline"></ion-icon>
            {{ touchOnly }}
          </ion-button>
          <ion-label class="install-hint install-hint-white">
            {{ switchLater }}<br>{{ installableWeb }}
          </ion-label>
        </div>
        <div v-else class="start-buttons">
          <ion-button shape="round" size="small" class="tall-button" @click="onClick('back')">
            <ion-icon :icon="arrowBackOutline"></ion-icon>
            {{ goBack }}
          </ion-button>
        </div>
      </div>

      <!-- NARROW -->

      <div v-show="!isWide">
        <!-- the way in: with voice, or touch only (from the main menu: back) -->
        <LandingChoices v-if="!fromMainPage && newApps" :key="languageInUse" onBlack @choose="onClick" />
        <div v-else-if="!fromMainPage" class="start-buttons">
          <ion-button shape="round" size="small" class="tall-button" @click="onClick('voice')">
            <ion-icon :icon="micOutline"></ion-icon>
            {{ playWithVoice }}
          </ion-button>
          <ion-button shape="round" size="small" class="tall-button" @click="onClick('touch')">
            <ion-icon :icon="handLeftOutline"></ion-icon>
            {{ touchOnly }}
          </ion-button>
          <ion-label class="install-hint install-hint-white">
            {{ switchLater }}<br>{{ installableWeb }}
          </ion-label>
        </div>
        <div v-else class="start-buttons">
          <ion-button shape="round" size="small" class="tall-button" @click="onClick('back')">
            <ion-icon :icon="arrowBackOutline"></ion-icon>
            {{ goBack }}
          </ion-button>
        </div>
      </div>

      <div class="smaller_font margin_between_video_rows">
        <p v-if="!newApps && !inApp" class="small-links">
          {{ stillNative }}
          <a href="https://play.google.com/store/apps/details?id=com.conceptual.verbalchess">Google Play</a> ·
          <a href="https://apps.apple.com/us/app/verbal-chess/id1602860192">App Store</a>
        </p>
        <p class="small-links">
          {{ openSource }}
          <a href="https://github.com/verbalchess/verbalchess.github.io">github.com/verbalchess/verbalchess.github.io</a>
        </p>
        {{ contactString }}: support@chessvis.com
        <p>
        Copyright 2021-2026, Conceptual Software, Inc. All Rights Reserved.
        </p>
      </div>
    </div>
  </div>
  <div v-if="fromMainPage">
    <ToolBar :style="styleToolbar" :elements="toolbarElements" :trigger="toolbarTrigger" @toolbar-click="toolbarClick" />
  </div>
</ion-content>
</ion-page>
</template>

<script setup>

// https://www.verbalchess.fun/commands.mp4
// https://www.verbalchess.fun/treadmill.mp4
// https://www.verbalchess.fun/blindfold.mp4
// https://www.verbalchess.fun/lichess.mp4

 

//https://www.docs4.dev/posts/easy-bootstrap-5-integration-with-vue-3-step-by-step-guide

  import { IonSelect,IonSelectOption,IonImg,IonLabel,IonCol, IonRow, IonGrid, IonButton, IonItem,IonInput,IonPage, IonContent, modalController } from '@ionic/vue';
  import { IonIcon,IonHeader,IonTitle,IonMenuButton,IonButtons,IonToolbar,IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle } from '@ionic/vue';

  import { downloadOutline,caretForwardOutline, caretUpOutline , caretDownOutline } from 'ionicons/icons';
  import { menuOutline,globeOutline,micOutline,handLeftOutline,arrowBackOutline } from 'ionicons/icons';

  import { computed } from "@vue/reactivity"
  import { ref , watch , onMounted } from 'vue'
  import { useConnectionStore } from '@/stores/connectionStore';
  import { useWindowSizeStore } from '@/stores/windowSizeStore';

  import {  buildStyleToolbar,buildStyleTopline,buildStyleMiddle,availableWidthHeight, scrollElement,
    buildStyleMiddleNoToolbar,
    calculateChessBoardRect, isScreenPortraitOrientation , buildStyleFullScreen } from '@/composables/screenSize'
  import { translateEnglishWords , translatePhrase , setTranslationLanguage } from '@/composables/translation';
  import { parseWordsSaid , buildWordListFromChoiceList, parseNumberWords } from '@/composables/wordlistSupport.js'

  import { generateErrorAlertText } from '@/composables/getData.js'
  import ToolBar from '@/components/ToolBar.vue'
  import TopLine from '@/components/TopLine.vue'
  import LandingChoices from '@/components/LandingChoices.vue'
  import { newApps, inStoreApp } from '@/composables/newApps.js'

// import bootstrap from 'bootstrap/dist/js/bootstrap.bundle.js';

  const connectionStore = useConnectionStore()
  const inApp = inStoreApp()

  const emit = defineEmits(['where-next','word-list','mic-is-muted'])

  const props = defineProps({
      wordsSaid : {
        type : String,
        default : ""
      },
      wordsSaidTrigger : {
        type : Number,
        default : 0
      },
      fromMainPage : {
        type : Boolean,
        default : false
      }
    })

  
  const wordsSaid = computed({get() {return props.wordsSaid}})
  const wordsSaidTrigger = computed({get() {return props.wordsSaidTrigger}})

  const fromMainPage = computed({get() {return props.fromMainPage}})

  const menuTrigger = ref(0)

  const wordlistTrigger = ref(0)
  const wordlistVoices = "command scroll up down done ignore mute listen";
  const wordlist = ref(wordlistVoices)
  emit("word-list",wordlistVoices)

  const smallScreenBreakpoint = 576
  const isWide = ref( window.innerWidth >= smallScreenBreakpoint)

  const languageInUse = ref(connectionStore.getLanguageInUse)

  const homeString = ref("")
  const featureString = ref("")
  const videoString = ref("")

  const heroHeading = ref("")
  const heroSubheading = ref("")
  const downloadAndroid = ref("")
  const downloadIOS = ref("")
  const playWebNow = ref("")
  const installableWeb = ref("")
  const playWithVoice = ref("")
  const touchOnly = ref("")
  const switchLater = ref("")
  const goBack = ref("")
  const stillNative = ref("")
  const recommendWeb = ref("")
  const openSource = ref("")

  const startPlayingButton = ref("")
  const playWhileHeading = ref("")
  const playWhileItem1 = ref("")
  
  const playWhileLi1 = ref("")
  const playWhileLi2 = ref("")
  const playWhileLi3 = ref("")
  const playWhileLi4 = ref("")
  
  const inActionHeading = ref("")
  const inActionSubheading = ref("")
  
  const inActionNavigateHeading = ref("")
  const inActionNavigateSubheading = ref("")
  const inActionPlayHeading = ref("")
  const inActionPlaySubheading = ref("")
  const inActionPlayWorldHeading = ref("")
  const inActionPlayWorldSubheading = ref("")
  const inActionBlindfoldHeading = ref("")
  const inActionBlindfoldSubheading = ref("")
  
  const chessForAllHeading = ref("")
  const chessForAllSubheading = ref("")
  const chessForAllDetail1 = ref("")
  const chessForAllDetail2 = ref("")
  const chessForAllDetail3 = ref("")
  const chessForAllDetail4 = ref("")

  const whatYouCanDoHeading = ref("")
  const whatYouCanDoSubHeading = ref("")
  const whatYouCanDo = ref([])        // [title, text] for each card
  const factsHeading = ref("")
  const whyFreeHeading = ref("")
  const whyFree = ref([])
  const facts = ref([])
  const heroFree = ref("")
  // blindfold training (the wording is in outreach/blindfold-wording.md, verbalchess-docs)
  const blindfold = ref({ heading : "", intro : "", stepsTitle : "", steps : [], waysTitle : "", ways : [], lost : "", voice : "" })
 
  const whyUniqueHeading = ref("")
  const whyUniqueSubheading = ref("")
  
  const experienceHeading = ref("")
  const experienceSubheading = ref("")

  const readyToPlay = ref("")
  const contactString = ref("")

  //const fromMainPage = ref(true)

  const languages = [
      { name :  translateEnglishWords("English"), radio : "en"},
      { name :  translateEnglishWords("Spanish"), radio : "es"},
      { name :  translateEnglishWords("French"), radio : "fr"},
      { name :  translateEnglishWords("German"), radio : "de"},
      { name :  translateEnglishWords("Italian"), radio : "it"},
      { name :  translateEnglishWords("Portuguese"), radio : "pt"},
    ]

  const titleString = ref(translateEnglishWords("Verbal Chess Landing Page"))
  const TOOLBAR_UP = 0
  const TOOLBAR_DOWN = 1

  const toolbarElements = ref([
    { index : TOOLBAR_UP, label : translateEnglishWords("Scroll Up") ,disabled : false},
    { index : TOOLBAR_DOWN, label : translateEnglishWords("Scroll Down") ,disabled : false},
    ])

  const toolbarTrigger = ref(0)

  const microphoneIsMuted = ref(connectionStore.getMicrophoneIsMuted)

  const windowSizeStore = useWindowSizeStore()

  const styleTopline = ref(buildStyleTopline(availableWidthHeight()))
  const styleMiddleNoToolbar = ref(buildStyleMiddleNoToolbar(availableWidthHeight()))
  const styleMiddle = ref(buildStyleMiddle(availableWidthHeight()))
  const styleMiddleToUse = ref((fromMainPage.value) ? styleMiddle : styleMiddleNoToolbar)
  const styleFullScreen = ref(buildStyleFullScreen())
  const styleToolbar = ref(buildStyleToolbar(availableWidthHeight()))

  translateText()

  watch(() => windowSizeStore.getWindowSize, () => {
    //console.log("size changed",window.innerWidth)

    styleFullScreen.value = buildStyleFullScreen()
    styleTopline.value = buildStyleTopline(availableWidthHeight())
    styleMiddleNoToolbar.value = buildStyleMiddleNoToolbar(availableWidthHeight())
    styleMiddle.value = buildStyleMiddle(availableWidthHeight())
    styleToolbar.value = buildStyleToolbar(availableWidthHeight())
    styleMiddleToUse.value = (fromMainPage.value) ? styleMiddle.value : styleMiddleNoToolbar.value

    isWide.value = (window.innerWidth >= smallScreenBreakpoint)
    menuTrigger.value++
    console.log("is wide",isWide.value)
  })

  watch(wordsSaidTrigger, (newVal,oldVal) => {
     //console.log('*********** words said ',props.wordsSaid)
     processWords(props.wordsSaid)
   })

   function translateText() {
      homeString.value =translatePhrase("Home")
      featureString.value =translatePhrase("Features")
      videoString.value =translatePhrase("Videos")

      heroHeading.value =translatePhrase("The World's Only Fully Voice-Controlled Chess App")
      heroSubheading.value =translatePhrase("Experience chess like never before - with your voice!")
      downloadAndroid.value =translatePhrase("Download For Android")
      downloadIOS.value =translatePhrase("Download For IOS")
      playWebNow.value =translatePhrase("Play Now on the Web (Where New Features Live)")
      installableWeb.value = translatePhrase("Installs to your home screen — works just like an app")
      playWithVoice.value = translatePhrase("Play with Voice")
      touchOnly.value = translatePhrase("Touch Only - Like ChessVis")
      switchLater.value = translatePhrase("You can switch any time: Use Voice, under Preferences.")
      goBack.value = translatePhrase("Go Back")
      stillNative.value = translatePhrase("Still using the Android or iOS app?")
      recommendWeb.value = translatePhrase("We recommend this web version: it gets the newest features first.")
      openSource.value = translatePhrase("Verbal Chess is open source (MIT license):")

      startPlayingButton.value =translatePhrase("Start Playing Now")
      playWhileHeading.value =translatePhrase("Play While You Do Other Things!")
      playWhileItem1.value =translatePhrase("Why stop life to play chess? With Verbal Chess, your moves flow naturally through voice commands. Cook dinner, go for a walk, or relax on the beach -- all while staying fully engaged in your match. Chess becomes part of your lifestyle, not a disruption.")
      
      playWhileLi1.value =translatePhrase("Cook dinner and call your moves hand-free")
      playWhileLi2.value =translatePhrase("Stay active while keeping your mind sharp")
      playWhileLi3.value =translatePhrase("Relax anywhere -- no screen tapping required")
      playWhileLi4.value =translatePhrase("Sneak in a match during a break at work")
      
      inActionHeading.value =translatePhrase("See Verbal Chess in Action")
      inActionSubheading.value =translatePhrase("Want to see how Verbal Chess works in real-time? Watch these quick 30-second demos showcasing the power of voice control in action. Experience how playing chess can be easier, more fun, and more accessible.")
      
      inActionNavigateHeading.value =translatePhrase("Navigate the Menus")
      inActionNavigateSubheading.value =translatePhrase("Every menu, every setting, every option — all controlled by voice, hands completely free.")
      inActionPlayHeading.value =translatePhrase("Play a Few Moves")
      inActionPlaySubheading.value =translatePhrase("Show how the player can issue voice commands to make moves on the chessboard.")
      inActionPlayWorldHeading.value =translatePhrase("Play Around the World")
      inActionPlayWorldSubheading.value =translatePhrase("In addition to playing the computer, play on Lichess.org against anyone around the world.")
      inActionBlindfoldHeading.value =translatePhrase("Everyone Can Play Blindfold Chess")
      inActionBlindfoldSubheading.value =translatePhrase("Call out your moves while the board stays in your mind. Blindfold chess, made achievable for everyone.")
      
      chessForAllHeading.value =translatePhrase("Chess for Everyone, Hands-Free!")
      chessForAllSubheading.value =translatePhrase("Verbal Chess was built with inclusivity in mind. Whether you live with limited mobility, visual impairments, or simply prefer a hands-free experience, this app makes the timeless game of chess accessible to all. Every move, every option, and every feature is voice-enabled -- so no one is left behind.")
      chessForAllDetail1.value =translatePhrase("Designed with accessibility first")
      chessForAllDetail2.value =translatePhrase("Voice commands work across every game function")
      chessForAllDetail3.value =translatePhrase("Bring chess to players who previously couldn't enjoy it")
      chessForAllDetail4.value =translatePhrase("Play chess anywhere your hands are busy")

      whatYouCanDoHeading.value = translatePhrase("And It Has All of This")
      whatYouCanDoSubHeading.value =translatePhrase("Verbal Chess isn't just voice-controlled. It's a complete chess program: play, learn and train, by voice, by touch, or both.")
      const T = translatePhrase
      whatYouCanDo.value = [
        [T("Play Against the Computer"), T("Play Stockfish at the strength you choose, or Maia, which plays the way people do at your level.")],
        [T("Play Online with the World"), T("Integrated with Lichess.org for 24/7 games. Find opponents worldwide, play fast or slow games, join tournaments or challenge friends.")],
        [T("Play Blindfold Chess"), T("The original idea behind Verbal Chess. Close your eyes, say your move, and hear your opponent's response. Step-by-step training makes it achievable for everyone.")],
        [T("Learn from the Very Beginning"), T("First Steps shows you the board, how each piece moves and how moves are written. Then come short lessons, your first whole game and five first openings.")],
        [T("Books You Play Through"), T("Two classics by World Champions: Capablanca's Chess Fundamentals and Lasker's Common Sense in Chess. You find the moves on the board, and you see why they work.")],
        [T("Over 5 Million Puzzles"), T("From Lichess, matched to your rating and never repeated. Solve them at your own pace, against the clock, visualized or blindfold.")],
        [T("Train Your Board Vision"), T("Visualization training to see the board without looking at it, exercises on real positions, and endgames from real games to win or hold.")],
        [T("Build Your Openings"), T("See what players at your level really play, build your own repertoire, and keep it fresh with a daily drill.")],
        [T("Learn from Your Own Games"), T("Bring in your games from Lichess and Chess.com and see where each one turned. Or share a board with your coach and talk as you play.")],
      ]
      factsHeading.value = T("Free. No Ads. No Registration. Open Source.")
      facts.value = [
        [T("Free"), T("All of it. Nothing to buy, no subscription, and no daily limit on puzzles, endgames or openings.")],
        [T("No Ads"), T("None, anywhere. Nothing between you and the board.")],
        [T("No Registration"), T("No account, no email and no password. Open it and play.")],
        [T("Open Source"), T("The code is public under the MIT license. Anyone can read it, check it or build on it.")],
        [T("Private"), T("What you say to play is understood on your device. It isn't recorded or sent to us. Your games and progress stay on your device too.")],
        [T("Six Languages"), T("Verbal Chess listens and speaks in English, Spanish, French, German, Italian and Portuguese.")],
      ]
      whyFreeHeading.value = T("Why Is It Free?")
      whyFree.value = [
        T("I got tired of trying to work out how to make money writing chess programs. I enjoy writing them far more than designing a freemium plan that makes sense."),
        T("For some people, Verbal Chess is the only way they can play chess. I don't want them cut off from the game if the day comes when I can no longer work on it. That is why the code is public, under the MIT license."),
        T("And frankly, if being free and open gets these programs the community of players they deserve, I will be very happy."),
      ]
      heroFree.value = T("Free. No ads. No registration. Open source (MIT license).")
      blindfold.value = {
        heading : translatePhrase("Learn to Play Without Seeing the Board"),
        intro : translatePhrase("Blindfold chess isn't a trick for masters. It's a skill you build a step at a time, and it helps you see further in every game you play."),
        stepsTitle : translatePhrase("Five steps, at your own pace"),
        // (the steps' names as the options show them)
        steps : [ [translatePhrase("Regular Pieces"), translatePhrase("The board as usual.")],
                  [translatePhrase("One Color Pieces"), translatePhrase("Every piece the same color. You remember whose is whose.")],
                  [translatePhrase("Two Color Discs"), translatePhrase("A disc for each piece. You remember what each one is.")],
                  [translatePhrase("One Color Disc"), translatePhrase("You see which squares are taken, and nothing more.")],
                  [translatePhrase("Empty Board"), translatePhrase("Only the squares.")] ],
        waysTitle : translatePhrase("Four ways to train"),
        ways : [ translatePhrase("Puzzles, with a blindfold rating of their own"), translatePhrase("Endgames from real games, played all the way out"), translatePhrase("Your openings, drilled from memory"), translatePhrase("Whole games against Stockfish, Maia or a friend") ],
        lost : translatePhrase("Lost the position? The pieces' squares are listed beside the board."),
        voice : translatePhrase("Say your moves and hear the replies. At the last step you don't need the screen at all.")
      }
    
      whyUniqueHeading.value =translatePhrase("Why Verbal Chess is Unique")
      whyUniqueSubheading.value =translatePhrase("Voice control allows you to focus on your game without being distracted by touching the screen. Perfect for multitaskers, users with disabilities, and anyone looking for a more immersive chess experience.")
      
      experienceHeading.value =translatePhrase("Experience Verbal Chess Anywhere, Anytime")
      experienceSubheading.value =translatePhrase("We are dedicated to broadening and developing chess as art, recreation, and as a significant element of culture.")

      readyToPlay.value =translatePhrase("Ready to Play?")
      contactString.value =translatePhrase("Contact us")
   }

    onMounted(() => {
      console.log("in mounted new landing page")
      if (!props.fromMainPage)
        connectionStore.setRunRequestFromLandingPage("no")
    })

    function reloadWithParam(paramName, paramValue) {
        var currentUrl = window.location.href;
        var newUrl;

        // Check if the URL already has a query string
        if (currentUrl.indexOf('?') > -1) {
            // If the parameter already exists, update its value
            if (currentUrl.indexOf(paramName + '=') > -1) {
                newUrl = currentUrl.replace(new RegExp(paramName + '=[^&]*'), paramName + '=' + paramValue);
            } else {
                // If not, append the new parameter
                newUrl = currentUrl + '&' + paramName + '=' + paramValue;
            }
        } else {
            // If no query string, add the first parameter
            newUrl = currentUrl + '?' + paramName + '=' + paramValue;
        }
        console.log("NEW URL",newUrl)
        window.location.href = newUrl;

    }

  function handleChange(ev,which) {
    console.log('ionChange fired with value: ' + ev.detail.value,which);

    switch (which) {
      case "language" :
        // if language changed, reload page
        if (languageInUse.value == ev.detail.value)
          break
        connectionStore.setLanguageIncludingSystem(ev.detail.value)
        languageInUse.value = ev.detail.value
        setTranslationLanguage(languageInUse.value)
        translateText()
        //window.location.reload(); // Or simply location.reload();
        break
  
    }
   
  }

  function handleCancel() {
    //console.log('ionCancel fired');
  }
  function handleDismiss() {
    //console.log('ionDismiss fired');
  }

  function onClick(result) {
    console.log("CLICK",result)
    switch (result) {
      case "android" :
        window.location.href = "https://play.google.com/store/apps/details?id=com.conceptual.verbalchess"
        break
      case "ios" :
        window.location.href = "https://apps.apple.com/us/app/verbal-chess/id1602860192"
        break
      case "web" :
      case "voice" :
      case "touch" :
        // in, with voice or touch only; the landing page isn't shown again
        connectionStore.setUseVoice(result == "touch" ? "no" : "yes")
        connectionStore.setStartOnLandingPage("no")
        if (!props.fromMainPage)
          connectionStore.setRunRequestFromLandingPage("yes")
        location.reload()
        break
      case "back" :
        processWords("command done")
        break
      case "chessvis" :
        window.location.href = "https://www.chessvis.com/"
        break
      case "features" :
      case "videos" :
      case "home" :
        document.getElementById(result).scrollIntoView({ behavior: 'smooth' });
        break
    }
  }

  function parseCommands(words,currentWordIndex) {
    
    console.log("in parse commands",words,currentWordIndex)
    var currentWord = (words.length > currentWordIndex) ? words[currentWordIndex] : "xyz"
    var nextWord = (words.length > currentWordIndex+1) ? words[currentWordIndex+1] : "xyz"
    var nextNextWord = (words.length > currentWordIndex+2) ? words[currentWordIndex+2] : "xyz"

    for (var i = 0; i < words.length; i++) {
        if (currentWord == "ignore") {
            return ["ignore",""];
        }
        if (currentWord == "done" || currentWord == "mute" || currentWord == "listen")
          return [currentWord,""]

        if (currentWord == "scroll") {
            if (nextWord == "up") {
                return ["scroll", "up"]
            }
            if (nextWord == "down") {
                return ["scroll", "down"]
            }
        }
        
        // add choices here
        currentWord = nextWord;
        nextWord = nextNextWord;
        nextNextWord = (i < words.length - 3) ? words[i + 3] : "xyz";
    }
    return (["ignore",""]);
  }
function processWords(text) {
    //console.log("text in engine Menu ",text)
    var returnArray = parseWordsSaid(text,parseCommands)
    //console.log("command found",returnArray)

    switch (returnArray[0]) {
      case "mute" :
        microphoneIsMuted.value = true 
        emit("mic-is-muted",microphoneIsMuted.value)
        connectionStore.setMicrophoneIsMuted(true)
        break
      case "listen" :
        microphoneIsMuted.value = false 
        emit("mic-is-muted",microphoneIsMuted.value)
        connectionStore.setMicrophoneIsMuted(false)
        break
      case "scroll" :
        scrollElement("scroll_point",returnArray[1])
        break
      case "done" :
        emit("where-next","/")    
        break
    }
  }

  function toolbarClick(arrayIndex) {
    switch (arrayIndex) {
      case TOOLBAR_UP :
        processWords("command scroll up")
        break
      case TOOLBAR_DOWN :
        processWords("command scroll down")
        break
    }
  }

   function toplineClick(whatClicked) {
    //console.log("topline",whatClicked)
    switch (whatClicked) {
      case "done" :
        processWords("command done")
        break;
      case "microphone" :
        microphoneIsMuted.value = !microphoneIsMuted.value 
        emit("mic-is-muted",microphoneIsMuted.value)
        connectionStore.setMicrophoneIsMuted(microphoneIsMuted.value)
        break

    }
  }  

</script>

<style scoped>

  /* @import 'bootstrap-icons/font/bootstrap-icons.css'; */
  /*@import 'bootstrap/dist/css/bootstrap.min.css';*/

.install-hint {
  display: block;
  text-align: center;
  font-style: italic;
  font-size: 13px;
  color: black;
  margin-top: 0px;
}

.store-links {
  margin: 4px 0 16px;
}

.store-buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.start-buttons {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin: 10px 0 16px;
}

.small-links a {
  color: inherit;
  text-decoration: underline;
}

.install-hint-white {
  color : white;
}

.tall-button {
  height: 41px;
  --padding-top: 8px;
  --padding-bottom: 8px;
}

.hero {
  color : black;
  text-align: center;
  background-color: #E7D4B4;
  margin: 0px;
}

.section2 {
  background-color: #FFFDFA;
  color : black;
  margin : 0px;
}

.dark_tan_background {
  background-color: #AE8968;
  color : white;
  margin : 0px;
}

.white_background {
  background-color: #FCFAF7;
  color : black;
  margin : 0px;
}

.black_background {
  background-color: black;
  color : white;
  margin : 0px;
}

/* blindfold training: two lists side by side, one under the other on a phone */
.blindfold_section {
  background-color: #FFFFFF;
  color : black;
  margin : 0px;
  padding-bottom : 24px;
}
.blindfold_columns {
  display : flex;
  flex-wrap : wrap;
  justify-content : center;
  gap : 12px 48px;
  max-width : 1000px;
  margin : 12px auto;
  padding : 0 16px;
  text-align : left;
}
.blindfold_column {
  flex : 1 1 320px;
  max-width : 460px;
}
.blindfold_column ol, .blindfold_column ul {
  margin : 8px 0;
  padding-left : 24px;
  font-size : 18px;
  line-height : 1.5;
}

/* the parts of the program, and the four facts: cards, three across on a wide screen, one on a phone */
.feature_cards {
  display : grid;
  grid-template-columns : repeat(auto-fit, minmax(260px, 1fr));
  gap : 14px;
  max-width : 1100px;
  margin : 16px auto 0 auto;
  padding : 0 16px 28px 16px;
}
.feature_card {
  background-color : #AE8968;
  color : white;
  border-radius : 8px;
  padding : 14px 16px;
  text-align : left;
}
.fact_card {
  background-color : #F1E9E0;
  color : black;
}
.fact_cards {
  grid-template-columns : repeat(auto-fit, minmax(280px, 1fr));
}
.why_free {
  max-width : 760px;
  margin : 0 auto 30px auto;
  padding : 0 20px;
  text-align : left;
  border-left : 4px solid #AE8968;
}
.why_free p {
  margin : 0 0 10px 0;
}
.why_free_signed {
  font-style : italic;
  text-align : right;
}

.hero_free {
  margin-top : 6px;
  font-weight : bold;
}

.very_light_background {
  background-color: #F8F6F4;
  color : black;
  margin : 0px;
}

.stacked_item_heading_spacing {
  margin-bottom : 5px;
}
.stacked_item_spacing {
  margin-top : 15px;
  border-radius: 5px;
}

.margin_between_video_rows {
  margin-top : 20px;
}
.video_frame {
  height : 350px;
  width : 234px;
}
.text_under_video {
  width : 250px;
}
.wide_margin {
  margin-left : 10%;
  margin-right : 10%;
}
.litte_left_right_margin {
  margin-left : 5px;
  margin-right : 5px;
}

.wider_margin {
  margin-left : 20%;
  margin-right : 20%;
}
.big_font_extra_margin_top {
  margin-top : 100px;
}
.ready_to_play_extra_margin {
  margin-top : 30px;
  margin-bottom : 10px;
}

.section_padding_top {
  padding-top : 30px;
}

.big_font {
  font-size : 30px;
  font-weight: bold;
  /* font-family: Georgia, 'Times New Roman', Times, serif; */
  /* font-family: Cambria, Cochin, Georgia, Times, 'Times New Roman', serif; */
  font-family: Times New Roman;
}

.big_font_small_screen {
  font-size : 22px;
  font-weight: bold;
  /* font-family: Georgia, 'Times New Roman', Times, serif; */
  /* font-family: Cambria, Cochin, Georgia, Times, 'Times New Roman', serif; */
  font-family: Times New Roman;
}

.medium_font {
  font-size : 20px;
  font-weight: bold;
  /* font-family: Georgia, 'Times New Roman', Times, serif; */
  /* font-family: Cambria, Cochin, Georgia, Times, 'Times New Roman', serif; */
  font-family: Times New Roman;
}

.text_centered {
  text-align: center;
}

.not_wide_margins {
  margin-left : 10px;
  margin-right : 10px;
}

.litte_extra_top_bottom {
  padding-top : 10px;
  padding-bottom : 10px;
}
.small_font {
    font-family: Verdana, Geneva, Tahoma, sans-serif;
    font-size : 14px;
    line-height: 1.4rem;
}

.smaller_font {
    font-family: Verdana, Geneva, Tahoma, sans-serif;
    font-size : 12px;
    line-height: 1.1rem;
}

.list_smaller_screen {
  margin-left : -30px;
}
.small_font_extra_margin {
  margin-top : 12px;
  margin-bottom : 13px;
}
.hero_buttons {
  color : white;
  font-size: 8px;
  background-color: #AE8968;
}

.padding_extra_bottom {
  padding-bottom : 20px;
}
.xc {
  display: flex;
  align-items: center;
  justify-content: center;
}

.small_gif {
  width : 200px;
  height : 200px;
  border-radius: 10px;
}

.border_rounded {
  border-radius: 10px;
}

 ion-button {
    --background: #AE8968;
  }
</style>