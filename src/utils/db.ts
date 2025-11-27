import dayjs from 'dayjs'

export type Category = { id: string; ownerUserId?: string | null; name: string; type: 'income' | 'expense'; iconKey: string; color: string }
export type Entry = { id: string; userId: string; type: 'income' | 'expense'; amountCent: number; currency: string; date: string; categoryId: string; note?: string; receiptUrl?: string; createdAt: string; updatedAt: string }
export type Budget = { id: string; userId: string; categoryId: string; month: string; limitCent: number; alertsEnabled: boolean }
export type Advice = { id: string; userId: string; month: string; highlights: any; improvements: any; generatedAt: string }

const LS_PREFIX = 'money_'

function read<T>(key: string): T[] { const raw = localStorage.getItem(LS_PREFIX + key); return raw ? JSON.parse(raw) : [] }
function write<T>(key: string, list: T[]) { localStorage.setItem(LS_PREFIX + key, JSON.stringify(list)) }

export function presetCategories(): Category[] {
  return [
    { id: 'preset_food', ownerUserId: null, name: '餐饮', type: 'expense', iconKey: 'restaurant', color: '#FF9F43' },
    { id: 'preset_transport', ownerUserId: null, name: '交通', type: 'expense', iconKey: 'directions_car', color: '#4B7BEC' },
    { id: 'preset_shopping', ownerUserId: null, name: '购物', type: 'expense', iconKey: 'shopping_bag', color: '#A55EEA' },
    { id: 'preset_rent', ownerUserId: null, name: '房租', type: 'expense', iconKey: 'home', color: '#2D98DA' },
    { id: 'preset_salary', ownerUserId: null, name: '工资', type: 'income', iconKey: 'payments', color: '#20BF6B' },
    { id: 'preset_invest', ownerUserId: null, name: '理财', type: 'income', iconKey: 'savings', color: '#26de81' }
  ]
}

export const db = {
  categories: {
    list(userId: string) {
      const mine = read<Category>('categories').filter(c => c.ownerUserId === userId)
      return [...presetCategories(), ...mine]
    },
    create(userId: string, payload: Omit<Category, 'id' | 'ownerUserId'>) {
      const list = read<Category>('categories')
      const id = crypto.randomUUID()
      list.push({ id, ownerUserId: userId, ...payload })
      write('categories', list)
      return id
    },
    update(userId: string, id: string, payload: Partial<Category>) {
      const list = read<Category>('categories')
      const idx = list.findIndex(c => c.id === id && c.ownerUserId === userId)
      if (idx >= 0) { list[idx] = { ...list[idx], ...payload } ; write('categories', list) }
    },
    remove(userId: string, id: string) {
      const list = read<Category>('categories').filter(c => !(c.id === id && c.ownerUserId === userId))
      write('categories', list)
    }
  },
  entries: {
    list(userId: string) { return read<Entry>('entries').filter(e => e.userId === userId) },
    create(userId: string, payload: Omit<Entry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
      const list = read<Entry>('entries')
      const id = crypto.randomUUID()
      const now = dayjs().toISOString()
      list.push({ id, userId, createdAt: now, updatedAt: now, ...payload })
      write('entries', list)
      return id
    },
    update(userId: string, id: string, payload: Partial<Entry>) {
      const list = read<Entry>('entries')
      const idx = list.findIndex(e => e.id === id && e.userId === userId)
      if (idx >= 0) { list[idx] = { ...list[idx], ...payload, updatedAt: dayjs().toISOString() } ; write('entries', list) }
    },
    remove(userId: string, id: string) {
      const list = read<Entry>('entries').filter(e => !(e.id === id && e.userId === userId))
      write('entries', list)
    }
  },
  budgets: {
    list(userId: string) { return read<Budget>('budgets').filter(b => b.userId === userId) },
    upsert(userId: string, payload: Omit<Budget, 'id' | 'userId'>) {
      const list = read<Budget>('budgets')
      const idx = list.findIndex(b => b.userId === userId && b.categoryId === payload.categoryId && b.month === payload.month)
      if (idx >= 0) list[idx] = { ...list[idx], ...payload }
      else list.push({ id: crypto.randomUUID(), userId, ...payload })
      write('budgets', list)
    }
  },
  advice: {
    list(userId: string) { return read<Advice>('advice').filter(a => a.userId === userId) },
    save(userId: string, payload: Omit<Advice, 'id' | 'userId' | 'generatedAt'>) {
      const list = read<Advice>('advice')
      list.push({ id: crypto.randomUUID(), userId, generatedAt: dayjs().toISOString(), ...payload })
      write('advice', list)
    }
  }
}
