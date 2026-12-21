<template>
  <div id="form-container" :class="{ 'text-light' : !isDark,'text-dark' : isDark}">
   <div class="form-wrap" :class="{ 'text-light' : !isDark,'text-dark' : isDark}">
    <h3>{{ message1 }}</h3>
    <div v-if="showEmail">
      <h4>For: {{ email }}</h4>
       <button @click="doSendVerifyEmail()" class="btn">Send Verification Email</button>
     </div>
     </div>
   </div>
<ToolBar />
</template>

<script setup>

import { ref } from 'vue';
import { useGetData } from '../../composables/getData.js'
import { useConnectionStore } from '../../stores/connectionStore.js';
import { doStartupCheck } from '../../composables/startupCheck.js'
import { useRouter } from 'vue-router';
import ToolBar from '@/components/ToolBar.vue'

const connectionStore = useConnectionStore()

const isDark = ref(connectionStore.getDarkmode != "light")

const emailStorage = connectionStore.getEmailAddress

const email = ref( (emailStorage == null) ? "" : emailStorage)

const message1 = ref("Please verify your email address.")
const showEmail= ref(true)

function doSendVerifyEmail () {
  message1.value = "Sending Verification Email..."
  var formData = { junk : "blah" }
  useGetData("send_verification_email.php", formData, processJsonResponse)
}

function processJsonResponse (json) {
  //console.log(" in email verification callback",json)
  if (json.hasOwnProperty('error')) {
    alert("ERROR while running -> " + json['programRun'] + "\n\n" + json['error'])
    return;
  }

  message1.value = json['mess']
}

</script>

<style scoped>

</style>