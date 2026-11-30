import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { parse, compileScript } from '@vue/compiler-sfc'
import { renderToString } from '@vue/server-renderer'
import ts from 'typescript'
import * as vue from 'vue'

const descriptor = parse(readFileSync(new URL('./SearchInput.vue', import.meta.url), 'utf8')).descriptor
const script = compileScript(descriptor, { id: 'search-test', inlineTemplate: true })

async function mount(props, { dialogOpen = false } = {}) {
  let keydown
  const context = { window: {}, exports: {}, require: id => ({
    vue,
    '@vueuse/core': { useEventListener(_target, _event, fn) { keydown = fn } },
    '@lucide/vue': new Proxy({}, { get: () => ({ render: () => null }) }),
    '@/composables/dialogStack': { hasOpenDialog: () => dialogOpen },
  })[id] }
  runInNewContext(ts.transpileModule(script.content, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText, context)
  await renderToString(vue.createSSRApp({ render: () => vue.h(context.exports.default, props) }))
  return keydown
}

function key(name, tagName = 'BODY') {
  const event = { key: name, target: { tagName }, ctrlKey: false, metaKey: false, altKey: false, defaultPrevented: false, prevented: false }
  event.preventDefault = () => { event.prevented = true }
  return event
}

test('hotkey 搜索框拦截「/」；输入中、弹窗打开或未开启 hotkey 时不拦截', async () => {
  const on = await mount({ hotkey: true })
  const slash = key('/')
  on(slash)
  assert.equal(slash.prevented, true)
  const typing = key('/', 'INPUT')
  on(typing)
  assert.equal(typing.prevented, false)
  const other = key('a')
  on(other)
  assert.equal(other.prevented, false)

  const dialog = key('/')
  ;(await mount({ hotkey: true }, { dialogOpen: true }))(dialog)
  assert.equal(dialog.prevented, false)

  const off = key('/')
  ;(await mount({}))(off)
  assert.equal(off.prevented, false)
})
