<template>
  <!-- In the "your data has moved" notices, when the server doesn't know the old app's
       sign-in: someone with an account signs in here; a guest, who has nothing to sign in
       with, can try again or write to us. Then the import runs again ("retry"). -->
  <div class="old-data-problem">
    <template v-if="guest">
      <p class="odp-problem" role="status">{{ T("We couldn't find your data with the old app's guest sign-in. Try again, and if it still doesn't work, write to us at {1} and we'll look for it.").replace("{1}", SUPPORT) }}</p>
      <ion-button expand="block" @click="emit('retry')">{{ T("Try Again") }}</ion-button>
      <ion-button expand="block" fill="outline" :href="'mailto:' + SUPPORT">{{ SUPPORT }}</ion-button>
    </template>
    <ChessvisPasswordReset v-else-if="resetting" :start-email="email" @reset="afterReset" @cancel="resetting = false" />
    <template v-else>
      <p class="odp-problem" role="status">{{ T("The old app's sign-in no longer works. Sign in once more to bring your data over.") }}</p>
      <ion-item>
        <ion-input v-model="email" type="email" autocomplete="username" :label="T('ChessVis email')" label-placement="stacked" />
      </ion-item>
      <ion-item>
        <ion-input v-model="password" type="password" autocomplete="current-password" :label="T('Password')"
                   label-placement="stacked" @keyup.enter="signIn" />
      </ion-item>
      <ion-button expand="block" :disabled="busy" @click="signIn">{{ T("Sign in") }}</ion-button>
      <ion-button expand="block" fill="clear" :disabled="busy" @click="message = ''; resetting = true">{{ T("Forgot password?") }}</ion-button>
      <p v-if="message" role="status" aria-live="polite">{{ message }}</p>
    </template>
  </div>
</template>

<script setup>
  import { IonButton, IonInput, IonItem } from '@ionic/vue'
  import { ref } from 'vue'
  import ChessvisPasswordReset from '@/components/ChessvisPasswordReset.vue'
  import { translatePhrase as T } from '@/composables/translation.js'
  import { chessvisSignIn, chessvisEmail } from '@/composables/chessvisImport.js'

  defineProps({ guest : { type : Boolean, default : false } })
  const emit = defineEmits(["retry"])

  const SUPPORT = "support@chessvis.com"
  const email = ref(chessvisEmail())
  const password = ref("")
  const message = ref("")
  const busy = ref(false)
  const resetting = ref(false)

  async function signIn() {
    if (busy.value || !email.value.trim() || !password.value)
      return
    busy.value = true
    message.value = T("Signing in") + "..."
    const problem = await chessvisSignIn(email.value, password.value)
    busy.value = false
    if (problem) {
      message.value = problem == "email" ? T("There's no ChessVis account with that email.") :
                      problem == "password" ? T("That password isn't right.") :
                      T("ChessVis can't be reached right now. Try again later.")
      return
    }
    emit("retry")
  }

  async function afterReset(account) {
    resetting.value = false
    email.value = account.email
    password.value = account.password
    await signIn()
  }
</script>

<style scoped>
.old-data-problem { margin: 0 0 14px; max-width: 480px; }
.odp-problem { color: var(--problem-color, #a85a00); font-weight: 600; }
</style>
