import localforage from 'localforage'

const store = localforage.createInstance({ name: 'money_receipts' })

export async function saveReceipt(file: File) {
  const id = crypto.randomUUID()
  await store.setItem(id, file)
  return id
}

export async function getReceiptUrl(id: string) {
  const f = await store.getItem<File>(id)
  if (!f) return ''
  return URL.createObjectURL(f)
}
