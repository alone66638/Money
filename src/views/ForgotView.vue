<template>
  <el-card style="max-width:480px;margin:40px auto">
    <el-alert title="演示环境使用本地重置：输入邮箱与新密码" type="info" show-icon />
    <el-form :model="form" style="margin-top:12px" @submit.prevent>
      <el-form-item label="邮箱">
        <el-input v-model="form.email" type="email">
          <template #prefix><span class="material-icons-round">mail</span></template>
        </el-input>
      </el-form-item>
      <el-form-item label="新密码">
        <el-input v-model="form.password" type="password" show-password>
          <template #prefix><span class="material-icons-round">lock</span></template>
        </el-input>
      </el-form-item>
      <el-button type="primary" @click="onReset">重置密码</el-button>
      <router-link class="link" style="margin-left:12px" to="/login"><span class="material-icons-round">login</span>返回登录</router-link>
    </el-form>
  </el-card>
</template>
<script setup lang="ts">
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../store/user'
const form = reactive({ email: '', password: '' })
const user = useUserStore()
async function onReset() {
  const usersRaw = localStorage.getItem('money_users')
  const users = usersRaw ? JSON.parse(usersRaw) : {}
  const target = Object.values(users).find((u:any) => u.email === form.email)
  if (!target) { ElMessage.error('账号不存在'); return }
  const { sha256 } = await import('../utils/crypto')
  target.passwordHash = await sha256(form.password)
  localStorage.setItem('money_users', JSON.stringify(users))
  ElMessage.success('密码已重置')
}
</script>
<style scoped>
.material-icons-round{ color:#9aa0a6 }
.link{ text-decoration:none; display:inline-flex; align-items:center; gap:6px; color: var(--color-primary) }
.el-card :deep(.el-input){ height:44px }
.el-card :deep(.el-input__inner){ padding-left:36px }
.el-card :deep(.el-form-item){ margin-bottom:16px }
@media (max-width: 768px){ .el-card{ width:calc(100vw - 32px); margin:24px auto } }
</style>
