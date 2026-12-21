<template>
  <!-- A forgotten ChessVis password, in three steps on this screen: a 6-digit code by
       email, the code, a new password. Then the parent signs in with it ("reset"). -->
  <div class="password-reset">
    <template v-if="step == 'email'">
      <p>{{ T("Enter your ChessVis email, and a 6-digit code will be sent to it.") }}</p>
      <ion-item>
        <ion-input v-model="email" type="email" autocomplete="username"
                   :label="T('ChessVis email')" label-placement="stacked" @keyup.enter="sendCode" />
      </ion-item>
      <ion-button expand="block" :disabled="busy" @click="sendCode">{{ T("Send code") }}</ion-button>
    </template>

    <template v-else-if="step == 'code'">
      <p>{{ T("A code is on its way to {1}. It works for 10 minutes.").replace("{1}", email.trim()) }}</p>
      <ion-item>
        <ion-input v-model="code" inputmode="numeric" autocomplete="one-time-code" :maxlength="6"
                   :label="T('6-digit code')" label-placement="stacked" @keyup.enter="checkCode" />
      </ion-item>
      <ion-button expand="block" :disabled="busy || code.trim().length != 6" @click="checkCode">
        {{ T("Check code") }}
      </ion-button>
      <ion-button expand="block" fill="clear" :disabled="busy" @click="sendCode">{{ T("Send a new code") }}</ion-button>
    </template>

    <template v-else-if="step == 'password'">
      <ion-item>
        <ion-input v-model="password" type="password" autocomplete="new-password"
                   :label="T('New password')" label-placement="stacked" />
      </ion-item>
      <ion-item>
        <ion-input v-model="password2" type="password" autocomplete="new-password"
                   :label="T('New password again')" label-placement="stacked" @keyup.enter="setPassword" />
      </ion-item>
      <ion-button expand="block" :disabled="busy" @click="setPassword">{{ T("Set password") }}</ion-button>
    </template>

    <ion-button expand="block" fill="outline" :disabled="busy" @click="emit('cancel')">{{ T("Cancel") }}</ion-button>
    <p class="reset-message" role="status" aria-live="polite" v-if="message">{{ message }}</p>
  </div>
</template>

<script setup>
  import { ref } from 'vue'
  import { IonItem, IonInput, IonButton } from '@ionic/vue'
  import { translatePhrase } from '@/composables/translation.js'
  import { chessvisSendResetCode, chessvisCheckResetCode, chessvisSetPassword } from '@/composables/chessvisImport.js'

  const props = defineProps({
    startEmail : { type : String, default : "" }
  })
  const emit = defineEmits(['reset', 'cancel'])

  const T = translatePhrase
  const UNREACHABLE = "ChessVis can't be reached right now. Try again later."

  const step = ref("email")
  const email = ref(props.startEmail || "")
  const code = ref("")
  const password = ref("")
  const password2 = ref("")
  const busy = ref(false)
  const message = ref("")

  async function sendCode() {
    if (busy.value)
      return
    if (!email.value.trim()) {
      message.value = T("Please enter your email.")
      return
    }
    busy.value = true
    message.value = ""
    const problem = await chessvisSendResetCode(email.value)
    busy.value = false
    if (problem) {
      message.value = problem == "email" ? T("There's no ChessVis account with that email.") : T(UNREACHABLE)
      return
    }
    code.value = ""
    step.value = "code"
  }

  async function checkCode() {
    if (busy.value || code.value.trim().length != 6)
      return
    busy.value = true
    message.value = ""
    const problem = await chessvisCheckResetCode(email.value, code.value)
    busy.value = false
    if (problem) {
      message.value = problem == "bad" ? T("That code isn't right.") :
                      problem == "expire" ? T("That code has expired. Send a new one.") : T(UNREACHABLE)
      return
    }
    step.value = "password"
  }

  async function setPassword() {
    if (busy.value)
      return
    if (!password.value) {
      message.value = T("Please enter a new password.")
      return
    }
    if (password.value != password2.value) {
      message.value = T("The passwords don't match.")
      return
    }
    busy.value = true
    message.value = ""
    const problem = await chessvisSetPassword(email.value, code.value, password.value)
    busy.value = false
    if (problem) {
      message.value = T(UNREACHABLE)
      return
    }
    message.value = T("Password changed.")
    emit("reset", { email : email.value.trim(), password : password.value })
  }
</script>

<style scoped>
.password-reset {
  margin-top: 8px;
}
.reset-message {
  margin-top: 8px;
}
</style>
