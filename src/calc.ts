export type Mode = 'home' | 'big'
export type Load = { name: string; watt: number; qty: number; day: number; night: number; motor?: boolean }
const L = (name: string, watt: number, qty: number, day: number, night: number, motor = false): Load => ({ name, watt, qty, day, night, motor })

export const home: Load[] = [
  L('لمبة LED', 10, 6, 1, 6), L('مروحة', 70, 3, 6, 6), L('ثلاجة', 150, 1, 12, 12, true), L('تلفزيون', 80, 1, 3, 3),
  L('شاحن موبايل', 10, 4, 2, 2), L('مكيف صحراوي', 250, 0, 6, 2, true), L('مكيف إسبليت', 1200, 0, 5, 0, true),
  L('غسالة', 500, 0, 1, 0, true), L('مضخة موية', 750, 0, 1, 0, true),
]
export const projects: Record<string, Load[]> = {
  'زراعي': [L('طلمبة رفع موية', 8780, 1, 6, 0, true), L('إنارة وسكن العمال', 1000, 1, 0, 8)],
  'تعدين': [L('طاحونة دهب', 17560, 1, 7, 0, true), L('كسارة حجر', 8780, 0, 5, 0, true), L('طلمبة رفع موية', 4829, 1, 5, 0, true), L('إنارة وسكن العمال', 3000, 1, 6, 8)],
  'مصنع أو ورشة': [L('ماكينة مصنع', 6585, 2, 7, 0, true), L('ضاغط هواء', 4000, 1, 4, 0, true), L('ماكينة لحام', 6000, 0, 2, 0), L('إنارة وسكن العمال', 1000, 1, 8, 2)],
}
export const prices = { panel: 250000, battery: 700000, inverter: 450000, extra: 15 }

// الثلاجة والفريزر الضاغط حقهم بيشتغل ويفصل، فنحسب نص ساعات التوصيل
export const cycling = ['ثلاجة', 'ديب فريزر']

export function calc(loads: Load[], mode: Mode, p: typeof prices) {
  const on = loads.filter(l => l.qty > 0 && l.watt > 0)
  const energy = (k: 'day' | 'night') => on.reduce((s, l) => s + l.watt * l.qty * l[k] * (cycling.includes(l.name) ? 0.5 : 1), 0) / 1000
  const running = (k: 'day' | 'night') => on.reduce((s, l) => s + (l[k] > 0 ? l.watt * l.qty : 0), 0) / 1000
  const day = energy('day'), night = energy('night')
  const run = Math.max(running('day'), running('night'))
  const motor = Math.max(0, ...on.filter(l => l.motor).map(l => l.watt / 1000))
  // هامش 25%، مع مراعاة تيار بدء أكبر موتور (3 أضعاف) وتحمل لحظي للإنفرتر ضعف قدرته
  const inverter = Math.ceil(Math.max(run * 1.25, (run + motor * 2) / 2))
  // مقاسات بطاريات الليثيوم: 1.28 kWh للمنظومات الصغيرة و5.12 kWh للأكبر
  const step = inverter <= 3 ? 1.28 : 5.12
  const battery = Math.round(Math.ceil(night / (0.9 * 0.93) / step) * step * 100) / 100
  const panels = Math.ceil((day + night / 0.85) / (5.5 * 0.75) / 0.55)
  const volt = mode === 'big' && inverter > 12 ? 'جهد عالي، 3 فاز' : inverter <= 3 ? '24 فولت' : '48 فولت'
  const cost = (panels * p.panel + battery * p.battery + inverter * p.inverter) * (1 + p.extra / 100)
  return { day, night, run, inverter, battery, panels, volt, cost, kwp: panels * 0.55, area: panels * 5 }
}
