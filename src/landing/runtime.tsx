import { createElement, Fragment, useEffect, useReducer, useRef, type ReactNode } from 'react'

/**
 * A small renderer for the landing page's template: HTML with {{ path }} holes, <sc-if value> and
 * <sc-for list as>. The page's behaviour is a class (`logic.js`) with state, setState and renderVals(),
 * the same shape as the design canvas it came from, so the page here is the one that was approved.
 */

type Vals = Record<string, unknown>
type Scope = Vals[]

export class DCLogic {
  state: Vals = {}
  /** Set by the host once mounted: re-renders the page. */
  _render: () => void = () => {}
  constructor(..._args: unknown[]) {}
  setState(part: Vals) {
    this.state = { ...this.state, ...part }
    this._render()
  }
  componentDidMount?(): void
  componentWillUnmount?(): void
  renderVals?(): Vals
}

const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g
const ONLY_HOLE = /^\{\{\s*([^}]+?)\s*\}\}$/

function lookup(path: string, scope: Scope): unknown {
  if (path === 'true') return true
  if (path === 'false') return false
  const [head, ...rest] = path.split('.')
  for (let i = scope.length - 1; i >= 0; i--) {
    if (head in scope[i]) {
      let v: unknown = scope[i][head]
      for (const k of rest) v = v == null ? undefined : (v as Vals)[k]
      return v
    }
  }
  return undefined
}

function fill(text: string, scope: Scope): string {
  return text.replace(HOLE, (_, p: string) => {
    const v = lookup(p, scope)
    return v == null ? '' : String(v)
  })
}

const EVENTS: Record<string, string> = {
  onclick: 'onClick',
  onkeydown: 'onKeyDown',
  onblur: 'onBlur',
  oninput: 'onInput',
  onmousedown: 'onMouseDown',
  onpointerdown: 'onPointerDown',
  onpointermove: 'onPointerMove',
  onpointerup: 'onPointerUp',
  onpointercancel: 'onPointerCancel',
  onpointerenter: 'onPointerEnter',
  onpointerleave: 'onPointerLeave',
}

const RENAME: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  autocomplete: 'autoComplete',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  srcset: 'srcSet',
}

const styleCache = new Map<string, Record<string, string>>()
function styleObject(css: string): Record<string, string> {
  const hit = styleCache.get(css)
  if (hit) return hit
  const out: Record<string, string> = {}
  for (const decl of css.split(';')) {
    const i = decl.indexOf(':')
    if (i < 0) continue
    const prop = decl.slice(0, i).trim()
    const value = decl.slice(i + 1).trim()
    if (!prop) continue
    const key = prop.startsWith('--') ? prop : prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
    out[key] = value
  }
  if (styleCache.size > 2000) styleCache.clear()
  styleCache.set(css, out)
  return out
}

/** Attribute names whose case the HTML parser drops but SVG needs. */
const SVG_CASE: Record<string, string> = {
  viewbox: 'viewBox',
  preserveaspectratio: 'preserveAspectRatio',
  pathlength: 'pathLength',
}

function renderNode(node: Node, scope: Scope, key: number): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    const t = node.nodeValue ?? ''
    return t.includes('{{') ? fill(t, scope) : t
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null
  const el = node as Element
  const tag = el.localName
  if (tag === 'sc-if') {
    const m = ONLY_HOLE.exec(el.getAttribute('value') ?? '')
    const on = m ? lookup(m[1], scope) : false
    return on ? createElement(Fragment, { key }, renderChildren(el, scope)) : null
  }
  if (tag === 'sc-for') {
    const m = ONLY_HOLE.exec(el.getAttribute('list') ?? '')
    const list = (m ? lookup(m[1], scope) : []) as unknown[]
    const as = el.getAttribute('as') ?? 'item'
    return createElement(
      Fragment,
      { key },
      (Array.isArray(list) ? list : []).map((item, i) =>
        createElement(Fragment, { key: i }, renderChildren(el, [...scope, { [as]: item }])),
      ),
    )
  }
  const props: Record<string, unknown> = { key }
  for (const attr of Array.from(el.attributes)) {
    const name = attr.name
    if (name.startsWith('hint-')) continue
    const raw = attr.value
    const ev = EVENTS[name]
    if (ev) {
      const m = ONLY_HOLE.exec(raw)
      const fn = m ? lookup(m[1], scope) : undefined
      if (typeof fn === 'function') props[ev] = fn
      continue
    }
    const value = raw.includes('{{') ? fill(raw, scope) : raw
    if (name === 'style') {
      props.style = styleObject(value)
      continue
    }
    const prop = RENAME[name] ?? SVG_CASE[name] ?? name
    if (prop === 'value' && tag === 'input') props.defaultValue = value
    else if ((name === 'inert' || name === 'disabled' || name === 'hidden' || name === 'required') && value === '') props[prop] = true
    else props[prop] = value
  }
  const kids = renderChildren(el, scope)
  return createElement(tag, props, ...(kids.length ? kids : []))
}

function renderChildren(el: Element, scope: Scope): ReactNode[] {
  const out: ReactNode[] = []
  el.childNodes.forEach((n, i) => out.push(renderNode(n, scope, i)))
  return out
}

/** Parses the template once and renders it from the logic's values on every change. */
export function Page({ template, makeLogic }: { template: string; makeLogic: (base: typeof DCLogic) => new () => DCLogic }) {
  const [, bump] = useReducer((n: number) => n + 1, 0)
  const root = useRef<Element | null>(null)
  const logic = useRef<DCLogic | null>(null)
  if (!root.current) {
    const doc = new DOMParser().parseFromString(`<body>${template}</body>`, 'text/html')
    root.current = doc.body
  }
  if (!logic.current) {
    const Logic = makeLogic(DCLogic)
    logic.current = new Logic()
  }
  const inst = logic.current
  inst._render = bump
  useEffect(() => {
    inst.componentDidMount?.()
    return () => inst.componentWillUnmount?.()
  }, [inst])
  const vals = inst.renderVals ? inst.renderVals() : {}
  return createElement(Fragment, null, renderChildren(root.current, [vals]))
}
