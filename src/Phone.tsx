import { useState } from 'react'
import { calc, cycling, home, projects, prices, type Load, type Mode } from './calc'
import { catalog } from './catalog'
import Pump from './Pump'

const n = (v: number) => Math.round(v * 10) / 10
const num = (v: string, max = 1e9) => Math.min(max, Math.max(0, Number(v)))
const icons: Record<string, string> = { 'لمبة LED': '💡', 'مروحة': '🌀', 'ثلاجة': '🧊', 'ديب فريزر': '❄️', 'تلفزيون': '📺', 'شاحن موبايل': '📱', 'لابتوب': '💻', 'راوتر': '📶', 'مكيف صحراوي': '💨', 'مكيف إسبليت': '🌬️', 'غسالة': '🧺', 'مكواة': '👕', 'غلاية موية': '☕', 'مضخة موية': '🚰', 'ماكينة لحام': '👨‍🏭', 'صاروخ قطع وتجليخ': '⚙️', 'دريل': '🔩', 'ضاغط هواء': '🎈', 'طلمبة رفع موية': '💧', 'طاحونة دهب': '🪙', 'كسارة حجر': '🪨', 'خلاط أو غربال هزاز': '🔄', 'ماكينة مصنع': '🏭', 'إنارة وسكن العمال': '🏕️', other: '➕' }
const tabs = ['الأحمال', 'المنظومة', 'الأسعار']
const priceNames = { panel: 'لوح 550 واط', battery: 'بطارية ليثيوم (لكل kWh)', inverter: 'إنفرتر (لكل kW)', extra: 'التركيب والملحقات %' }

export default function Phone() {
  const [mode, setMode] = useState<Mode>('home')
  const [kind, setKind] = useState('زراعي')
  const [homeList, setHome] = useState(home)
  const [bigList, setBig] = useState(projects)
  const [tab, setTab] = useState(0)
  const [p, setP] = useState(prices)

  const [picking, setPicking] = useState(false)
  const [sel, setSel] = useState<string[]>([])
  const closePicker = () => { setPicking(false); setSel([]) }

  const list = mode === 'home' ? homeList : bigList[kind]
  const setList = (l: Load[]) => mode === 'home' ? setHome(l) : setBig({ ...bigList, [kind]: l })
  const edit = (i: number, change: Partial<Load>) => setList(list.map((x, j) => j === i ? { ...x, ...change } : x))
  const r = calc(list, mode, p)
  const example = mode === 'home' ? home : projects[kind]
  const empty = r.panels === 0
  const open = picking || list.length === 0
  const add = () => {
    setList([...list, ...sel.map(k => {
      const known = example.find(x => x.name === k)
      if (known) return { ...known, qty: 1 }
      const item = catalog[k]
      return item ? { name: k, watt: item.sizes[0][1], qty: 1, day: cycling.includes(k) ? 12 : 1, night: cycling.includes(k) ? 12 : 0, motor: item.motor }
        : { name: 'جهاز جديد', watt: 0, qty: 1, day: 1, night: 0 }
    })])
    closePicker()
  }

  const rows = [
    ['الألواح', `${r.panels} لوح × 550 واط (${n(r.kwp)} kWp)`],
    ['البطارية', r.battery ? `ليثيوم LiFePO4 بسعة ${r.battery} kWh` : 'بدون بطارية (تشغيل نهاري)'],
    ['الإنفرتر', `${r.inverter} kW، موجة جيبية نقية`],
    ['جهد المنظومة', r.volt],
    ['مساحة الألواح', `حوالي ${r.area} متر مربع`],
  ]
  const share = `منظومتي الشمسية:\n${rows.map(x => x.join(': ')).join('\n')}`

  return (<div className="screen">
    <div className="top">
      <div className="modes">
        <button className={mode === 'home' ? 'on' : ''} onClick={() => { setMode('home'); closePicker() }}>منظومة منزل</button>
        <button className={mode === 'big' ? 'on' : ''} onClick={() => { setMode('big'); closePicker() }}>مشروع كبير</button>
      </div>
      <small>منظومتك المقترحة</small>
      {empty ? <b>اختار أجهزتك</b> : <div className="summary">
        <div><b>{r.panels}</b>لوح</div>
        <div><b>{r.battery}</b>kWh بطارية</div>
        <div><b>{r.inverter}</b>kW إنفرتر</div>
      </div>}
      <nav>{tabs.map((t, i) => <button key={t} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>{t}</button>)}</nav>
    </div>
    <div className="body">
      {tab === 0 && <>
        {mode === 'big' && <label>نوع المشروع<select value={kind} onChange={e => { setKind(e.target.value); closePicker() }}>{Object.keys(bigList).map(k => <option key={k}>{k}</option>)}</select></label>}
        {mode === 'big' && kind === 'زراعي' && <Pump />}
        <div className="example">
          <button onClick={() => { setList([]); setSel([]) }}>امسح المثال</button>
          <button onClick={() => { setList(example); closePicker() }}>رجّع المثال</button>
        </div>
        {open ? <>
          <strong>اختار أجهزتك</strong>
          <div className="grid">
            {[...Object.keys(catalog).filter(k => mode === 'big' || !catalog[k].big), 'other'].map(k =>
              <button key={k} aria-pressed={sel.includes(k)} onClick={() => setSel(sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k])}>
                <i aria-hidden="true">{icons[k]}</i>{k === 'other' ? 'جهاز آخر' : k}
              </button>)}
          </div>
          <div className="confirm">
            <button className="on" disabled={!sel.length} onClick={add}>{sel.length ? `أضف (${sel.length})` : 'اختار جهاز أو أكتر'}</button>
            {list.length > 0 && <button onClick={closePicker}>رجوع</button>}
          </div>
        </> : <>
        <button onClick={() => setPicking(true)}>+ أضف جهاز جديد</button>
        {list.map((l, i) => <div key={mode + kind + i} className={'card' + (l.qty ? ' best' : '')}>
          {catalog[l.name] ? <>
            <strong>{l.name}</strong>
            <label>الحجم<select value={l.watt} onChange={e => edit(i, { watt: +e.target.value })}>
              {!catalog[l.name].sizes.some(x => x[1] === l.watt) && <option value={l.watt}>قيمة خاصة ({l.watt} واط)</option>}
              {catalog[l.name].sizes.map(([t, w]) => <option key={t} value={w}>{t} ({w} واط)</option>)}
            </select></label>
          </> : <input aria-label="اسم الجهاز" value={l.name} onChange={e => edit(i, { name: e.target.value })} />}
          <div className="row">
            <label>العدد<input type="number" value={l.qty} onChange={e => edit(i, { qty: num(e.target.value) })} /></label>
            <label>واط<input type="number" value={l.watt} onChange={e => edit(i, { watt: num(e.target.value) })} /></label>
            <label>ساعات نهار<input type="number" value={l.day} onChange={e => edit(i, { day: num(e.target.value, 12) })} /></label>
            <label>ساعات ليل<input type="number" value={l.night} onChange={e => edit(i, { night: num(e.target.value, 12) })} /></label>
          </div>
          {cycling.includes(l.name) && <small>أدخل ساعات التوصيل، وبنحسب نصها لأن الضاغط بيفصل ويشتغل.</small>}
          {!catalog[l.name] && <label className="check"><input type="checkbox" checked={!!l.motor} onChange={e => edit(i, { motor: e.target.checked })} />فيه موتور (زي الطلمبة)</label>}
          <button className="del" onClick={() => setList(list.filter((_, j) => j !== i))}>احذف</button>
        </div>)}
        <button className="on" onClick={() => setTab(1)}>اعرض منظومتي</button>
        </>}
      </>}
      {tab === 1 && (empty ? <p>حدد عدد الأجهزة وساعات تشغيلها أولاً.</p> : <>
        {rows.map(([a, b]) => <div key={a} className="card"><span>{a}</span><strong>{b}</strong></div>)}
        <div className="card">استهلاكك: {n(r.day)} kWh بالنهار و {n(r.night)} kWh بالليل</div>
        <div className="card best"><span>التكلفة التقديرية</span><strong>{Math.round(r.cost).toLocaleString('en-US')} ج.س</strong></div>
        {mode === 'big' && <div className="card">المشاريع الكبيرة تحتاج زيارة مهندس للموقع. الطلمبات والموتورات تحتاج VFD أو بادئ ناعم.</div>}
        <a className="wa" href={'https://wa.me/?text=' + encodeURIComponent(share)} target="_blank" rel="noreferrer">أرسل المواصفات بالواتساب</a>
      </>)}
      {tab === 2 && <>
        <p>أسعار تجريبية، أدخل أسعار السوق عندك.</p>
        {(Object.keys(p) as (keyof typeof p)[]).map(k => <label key={k}>{priceNames[k]}<input type="number" value={p[k]} onChange={e => setP({ ...p, [k]: num(e.target.value) })} /></label>)}
      </>}
    </div>
  </div>)
}
