export async function sha256(input: string) {
  const enc = new TextEncoder().encode(input)
  const hashBuffer = await crypto.subtle.digest('SHA-256', enc)
  const view = new DataView(hashBuffer)
  let hex = ''
  for (let i = 0; i < view.byteLength; i++) {
    hex += ('00' + view.getUint8(i).toString(16)).slice(-2)
  }
  return hex
}
