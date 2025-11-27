import { defineStore } from 'pinia'
import { sha256 } from '../utils/crypto'

type User = { id: string; email: string; nickname: string; passwordHash: string }

const LS_USERS = 'money_users'
const LS_SESSION = 'money_session'

function getUsers(): Record<string, User> {
  const raw = localStorage.getItem(LS_USERS)
  return raw ? JSON.parse(raw) : {}
}

function setUsers(users: Record<string, User>) {
  localStorage.setItem(LS_USERS, JSON.stringify(users))
}

export const useUserStore = defineStore('user', {
  state: () => ({ currentUserId: localStorage.getItem(LS_SESSION) || '' as string }),
  actions: {
    async register(email: string, password: string, nickname: string) {
      const users = getUsers()
      const exists = Object.values(users).find(u => u.email === email)
      if (exists) throw new Error('邮箱已被注册')
      const id = crypto.randomUUID()
      const passwordHash = await sha256(password)
      users[id] = { id, email, nickname, passwordHash }
      setUsers(users)
      this.currentUserId = id
      localStorage.setItem(LS_SESSION, id)
    },
    async login(email: string, password: string) {
      const users = getUsers()
      const target = Object.values(users).find(u => u.email === email)
      if (!target) throw new Error('账号不存在')
      const hash = await sha256(password)
      if (hash !== target.passwordHash) throw new Error('密码错误')
      this.currentUserId = target.id
      localStorage.setItem(LS_SESSION, target.id)
    },
    logout() {
      this.currentUserId = ''
      localStorage.removeItem(LS_SESSION)
    },
    async updateProfile(payload: { nickname?: string; password?: string }) {
      const id = this.currentUserId
      if (!id) throw new Error('未登录')
      const users = getUsers()
      const u = users[id]
      if (!u) throw new Error('用户不存在')
      if (payload.nickname) u.nickname = payload.nickname
      if (payload.password) u.passwordHash = await sha256(payload.password)
      setUsers(users)
    }
  }
})
