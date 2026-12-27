<template>
  <!-- A history: each game with a diagram of its first position (the Endgame Trainer,
       Exercises). rows: [{ id, fen, side, right : true | false | null, name, about }] -->
  <!-- (EyeGaze Chess, css/eyegaze.css: the rows are big blocks, one under another) -->
  <ion-list class="eg-rows eg-rows-one">
    <ion-item v-if="!rows.length" lines="none" class="eg-wide"><ion-label>{{ empty }}</ion-label></ion-item>
    <ion-item v-for="(row, i) in rows" :key="row.id" button @click="emit('open', i)">
      <BoardDiagram class="diagram" :fen="row.fen" :side="row.side" />
      <ion-label class="row">
        <div class="name">{{ i + 1 }}. <span :class="row.right ? 'good' : row.right == null ? '' : 'bad'">{{
          row.right ? "✓" : row.right == null ? "–" : "✗" }}</span> {{ row.name }}</div>
        <div class="about">{{ row.about }}</div>
      </ion-label>
    </ion-item>
  </ion-list>
</template>

<script setup>
  import { IonList, IonItem, IonLabel } from '@ionic/vue'
  import BoardDiagram from '@/components/BoardDiagram.vue'
  defineProps({ rows : { type : Array, required : true }, empty : { type : String, default : "" } })
  const emit = defineEmits(['open'])
</script>

<style scoped>
.diagram { margin: 8px 14px 8px 0; }
.row { white-space: normal; }
.name { font-size: 18px; font-weight: 600; }
.about { font-size: 15px; opacity: 0.85; margin-top: 2px; }
.good { color: #2fb14f; }
.bad { color: #e05252; }
</style>
