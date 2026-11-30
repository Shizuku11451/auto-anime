<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Info, Sparkles } from '@lucide/vue'
import RouteLink from '@/components/ui/RouteLink.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import NavIcon from './NavIcon.vue'
import ServiceTools from './ServiceTools.vue'
import { useAppStore } from '@/stores/app'
import { NAV_ITEMS } from '@/nav'
import { useDialogs } from '@/stores/dialogs'
import { useUpdateStore } from '@/stores/update'
import { isDevVersion } from '@/utils/update'

const route = useRoute()
const store = useAppStore()
const activeIndex = computed(() => Math.max(0, NAV_ITEMS.findIndex((n) => n.name === route.name)))

const update = useUpdateStore()
const { openUpdate } = useDialogs()
/** dev 之外显示真实版本号，方便确认更新是否生效 */
const versionText = computed(() => {
  const label = update.currentLabel.value
  if (!label || isDevVersion(label.split(' ')[0])) return 'dev · 本地服务'
  return `v${label.replace(/^v/, '')}`
})
const versionTitle = computed(() =>
  update.updateAvailable.value ? `${versionText.value} · 发现新版本 ${update.info.value?.latest || ''}`.trim() : versionText.value,
)
const connectionText = computed(() =>
  store.runtimeError.value ? '服务连接异常' : store.status.value ? '服务已连接' : '正在连接服务',
)

function showRelease() {
  update.dismiss()
  openUpdate()
}
</script>

<template>
  <aside class="sidebar">
    <div class="side-brand"><img src="/favicon.svg" width="28" height="28" alt="" /><span>自动追番</span></div>
    <nav class="nav" aria-label="主导航" :style="{ '--active': activeIndex }">
      <span class="nav-indicator" aria-hidden="true" />
      <RouteLink
        v-for="(item, i) in NAV_ITEMS"
        :key="item.name"
        :to="item.to"
        :active="i === activeIndex"
        :title="item.label"
        class="nav-link"
        :class="{ active: i === activeIndex }"
      >
        <NavIcon :icon="item.icon" :name="item.name" :active="i === activeIndex" class="nav-ic" />
        <span class="nav-label">{{ item.label }}</span>
      </RouteLink>
    </nav>

    <div class="spacer" />

    <div class="side-foot">
      <div class="connection" role="status">
        <i :class="{ off: store.runtimeError.value, pending: !store.status.value }" aria-hidden="true" />
        <span>{{ connectionText }}</span>
      </div>
      <button
        type="button"
        class="foot-ver"
        :class="{ hot: update.updateAvailable.value, unread: update.notify.value }"
        :title="versionTitle"
        @click="showRelease"
      >
        <component :is="update.updateAvailable.value ? Sparkles : Info" aria-hidden="true" />
        <span>{{ update.updateAvailable.value ? '发现新版本' : versionText }}</span>
      </button>
      <div class="foot-row">
        <ServiceTools />
        <ThemeToggle />
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  width: var(--sidebar-w);
  height: 100dvh;
  flex: none;
  display: flex;
  flex-direction: column;
  padding: 18px 12px 14px;
  background: var(--surface);
  border-right: 1px solid var(--line);
  overflow: hidden auto;
}
.side-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 8px 18px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.side-brand img { width: 28px; height: 28px; border-radius: 7px; }

.nav {
  --row: 38px;
  --gap: 2px;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--gap);
}
.nav-indicator {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: var(--row);
  border-radius: var(--r-sm);
  background: var(--accent-soft);
  transform: translateY(calc(var(--active) * (var(--row) + var(--gap))));
  transition: transform var(--t-med) var(--ease-out);
  pointer-events: none;
}
.nav-link {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 11px;
  height: var(--row);
  padding: 0 10px;
  border-radius: var(--r-sm);
  color: var(--text-2);
  font-size: 13.5px;
  font-weight: 550;
  text-decoration: none;
  transition:
    color var(--t-med) var(--ease-out),
    background var(--t-fast) var(--ease-out);
}
.nav-link:hover {
  color: var(--text);
  text-decoration: none;
}
.nav-link:hover:not(.active) {
  background: var(--surface-2);
}
.nav-link.active {
  color: var(--accent);
  font-weight: 650;
}
.nav-ic {
  width: 18px;
  height: 18px;
  color: var(--text-3);
  transition: color var(--t-med) var(--ease-out);
}
.nav-link:hover .nav-ic {
  color: var(--text-2);
}
.nav-link.active .nav-ic {
  color: var(--accent);
}
.nav-label {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.spacer {
  flex: 1;
  min-height: 16px;
}
.side-foot {
  border-top: 1px solid var(--line);
  padding-top: 12px;
  margin-top: 12px;
  display: grid;
  gap: 2px;
  font-size: 12.5px;
  color: var(--text-3);
}
.connection,
.foot-ver {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 32px;
  padding: 0 10px;
}
.connection i { width: 7px; height: 7px; margin: 0 5.5px; border-radius: 50%; background: var(--green); flex: none; }
.connection i.pending { background: var(--text-3); }
.connection i.off { background: var(--red); }
.foot-ver {
  position: relative;
  width: 100%;
  border: 0;
  border-radius: var(--r-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    color var(--t-fast) var(--ease-out),
    background var(--t-fast) var(--ease-out);
}
.foot-ver svg {
  width: 16px;
  height: 16px;
  margin: 0 1px;
  flex: none;
}
.foot-ver span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.foot-ver:hover {
  color: var(--text);
  background: var(--surface-2);
}
.foot-ver.hot {
  color: var(--accent);
  font-weight: 600;
}
.foot-ver.unread::after {
  content: "";
  position: absolute;
  top: 50%;
  right: 10px;
  width: 7px;
  height: 7px;
  translate: 0 -50%;
  border-radius: 50%;
  background: var(--accent);
}
.foot-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}
.foot-row > :first-child { flex: 1; min-width: 0; }
</style>
