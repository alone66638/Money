<template>
  <el-card class="auth-card">
    <el-form :model="form" @submit.prevent>
      <el-form-item label="邮箱">
        <el-input v-model="form.email" type="email" placeholder="请输入邮箱">
          <template #prefix><span class="material-icons-round">mail</span></template>
        </el-input>
      </el-form-item>
      <el-form-item label="密码">
        <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password>
          <template #prefix><span class="material-icons-round">lock</span></template>
        </el-input>
      </el-form-item>
      <el-space>
        <el-button type="primary" @click="onLogin">登录</el-button>
        <router-link class="link" to="/register"><span class="material-icons-round">person_add</span>注册</router-link>
        <router-link class="link" to="/forgot"><span class="material-icons-round">key</span>忘记密码</router-link>
      </el-space>
    </el-form>
  </el-card>
</template>
<script setup lang="ts">
import { reactive } from 'vue'
import { useUserStore } from '../store/user'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
const form = reactive({ email: '', password: '' })
const user = useUserStore()
const router = useRouter()
async function onLogin() { try { await user.login(form.email, form.password); ElMessage.success('登录成功'); router.push('/') } catch(e:any) { ElMessage.error(e.message) } }
</script>
<style scoped>
.auth-card{max-width:480px;margin:64px auto;backdrop-filter:saturate(180%) blur(6px);border:1px solid #eef2f7}
.auth-card :deep(.el-input){ height:44px }
.auth-card :deep(.el-input__inner){ padding-left:36px }
.auth-card :deep(.el-form-item){ margin-bottom:16px }
.auth-card :deep(.el-button){ height:40px }
.material-icons-round{ color:#9aa0a6 }
.link{ text-decoration:none; display:inline-flex; align-items:center; gap:6px; color: var(--color-primary) }
@media (max-width: 768px){ .auth-card{ width:calc(100vw - 32px); margin:24px auto } }
</style>
