<script setup lang="ts">
defineProps<{ drivers: { id: string; name: string; stop: string; etaMin: number; late: boolean }[] }>();
</script>

<template>
  <main class="board">
    <h1>Drivers on shift</h1>
    <table>
      <thead><tr><th>Driver</th><th>Current stop</th><th>ETA</th><th>Status</th><th></th></tr></thead>
      <tbody>
        <tr v-for="d in drivers" :key="d.id" :class="{ late: d.late }">
          <td>{{ d.name }}</td>
          <td>{{ d.stop }}</td>
          <td class="num">{{ d.etaMin }} min</td>
          <td>{{ d.late ? "Late" : "On time" }}</td>
          <td><button type="button">Reassign {{ d.name }}</button></td>
        </tr>
      </tbody>
    </table>
  </main>
</template>

<style scoped>
.board { color-scheme: dark; background: oklch(20% 0.01 250); color: oklch(92% 0.01 90); min-height: 100dvh; }
.num { font-variant-numeric: tabular-nums; }
.late td { color: oklch(80% 0.14 75); }
button { background: oklch(70% 0.12 215); color: oklch(18% 0.01 250); }
</style>
