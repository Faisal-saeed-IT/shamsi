import { useState } from 'react'

export default function Pump() {
  const [head, setHead] = useState(40)
  const [flow, setFlow] = useState(30)
  // القدرة الهيدروليكية = التصريف × الرفع / 367، بكفاءة طلمبة وموتور حوالي 50%
  const need = (flow * head) / 367 / 0.5 / 0.746
  const size = [3, 5.5, 7.5, 10, 15, 20, 30, 40].find(h => h >= need)
  return (<div className="card">
    <strong>ما عارف حجم الطلمبة؟</strong>
    <div className="row">
      <label>الرفع الكلي (متر)<input type="number" min="0" value={head} onChange={e => setHead(Math.max(0, +e.target.value))} /></label>
      <label>الموية (م³ في الساعة)<input type="number" min="0" value={flow} onChange={e => setFlow(Math.max(0, +e.target.value))} /></label>
    </div>
    <span>{size ? `تحتاج تقريباً ${size} حصان، اختارها من "الحجم" تحت` : 'أكبر من 40 حصان، تحتاج تصميم مهندس'}</span>
  </div>)
}
