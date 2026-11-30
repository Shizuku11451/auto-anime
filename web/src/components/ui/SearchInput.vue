<script setup lang="ts">
import { ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import { Search, X } from '@lucide/vue'
import { hasOpenDialog } from '@/composables/dialogStack'

const props = withDefaults(defineProps<{ placeholder?: string; width?: string; hotkey?: boolean }>(), { placeholder: '搜索', width: '280px' })
const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ enter: [] }>()
const input = ref<HTMLInputElement | null>(null)
function clear() { model.value = ''; input.value?.focus() }
defineExpose({ focus: () => input.value?.focus() })

/* hotkey：按「/」聚焦本搜索框；弹窗打开或正在输入时不拦截。 */
function typing(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))
}
useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if (!props.hotkey || event.key !== '/' || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || hasOpenDialog() || typing(event.target)) return
  event.preventDefault()
  input.value?.focus()
})
</script>

<template>
  <label class="search" :style="{ width }">
    <Search class="search-ic" aria-hidden="true" />
    <input ref="input" v-model="model" type="search" :aria-label="placeholder" :placeholder="placeholder" :aria-keyshortcuts="hotkey ? '/' : undefined" autocomplete="off" @keydown.enter="emit('enter')" />
    <kbd v-if="hotkey && !model" class="hint" aria-hidden="true">/</kbd>
    <Transition name="fade">
      <button v-if="model" type="button" class="clear" aria-label="清除搜索" @click="clear">
        <X />
      </button>
    </Transition>
  </label>
</template>

<style scoped>
.search {
  position: relative;
  display: block;
  max-width: 100%;
}
.search-ic {
  position: absolute;
  left: 12px;
  top: 50%;
  translate: 0 -50%;
  width: 15px;
  height: 15px;
  color: var(--text-3);
  pointer-events: none;
  transition: color var(--t-fast) var(--ease-out);
}
.search:focus-within .search-ic {
  color: var(--accent);
}
/* 与全局 input[type=search] 同优先级会被覆盖，所以带上父选择器 */
.search input {
  padding-left: 36px;
  padding-right: 34px;
  border-radius: var(--r-sm);
}
.clear {
  position: absolute;
  right: 6px;
  top: 50%;
  translate: 0 -50%;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--text-3);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition:
    background var(--t-fast) var(--ease-out),
    color var(--t-fast) var(--ease-out);
}
.clear:hover {
  background: var(--surface-3);
  color: var(--text);
}
.clear svg {
  width: 14px;
  height: 14px;
}
/* 提示「/」快捷键；触屏设备没有键盘，不显示 */
.hint {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  min-width: 20px;
  padding: 1px 6px;
  border: 1px solid var(--line-strong);
  border-radius: var(--r-sm);
  color: var(--text-3);
  font: 500 11px/16px ui-monospace, monospace;
  text-align: center;
  pointer-events: none;
}
.search:focus-within .hint { display: none; }
@media (hover: none) { .hint { display: none; } }
</style>
