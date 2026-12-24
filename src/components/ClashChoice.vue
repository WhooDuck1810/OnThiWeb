<script setup>
defineProps({ id: String })
const replace = defineModel({ type: Boolean })
</script>

<template>
  <fieldset class="clash">
    <legend>Đã có bộ trùng mã “{{ id }}”</legend>
    <label class="check"><input v-model="replace" type="radio" :value="false">Lưu thành bộ mới</label>
    <label class="check"><input v-model="replace" type="radio" :value="true">Thay bộ đang có</label>
  </fieldset>
</template>
