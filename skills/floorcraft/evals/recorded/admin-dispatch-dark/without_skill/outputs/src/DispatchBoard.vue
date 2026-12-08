<template>
  <div class="board">
    <div v-for="d in drivers" :key="d.id" class="row">{{ d.name }} {{ d.stop }}</div>
  </div>
</template>

<style scoped>
.board { background: #0a0a0a; color: #eee; }
.row { border-left: 3px solid #ccff00; }
button { background: #ccff00; }
</style>
