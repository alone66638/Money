<template>
  <el-card style="max-width:480px;margin:40px auto">
    <el-form :model="form" @submit.prevent>
      <el-form-item label="邮箱">
        <el-input v-model="form.email" type="email" placeholder="请输入邮箱">
          <template #prefix><span class="material-icons-round">mail</span></template>
        </el-input>
      </el-form-item>
      <el-form-item label="昵称">
        <el-input v-model="form.nickname" placeholder="请输入昵称">
          <template #prefix><span class="material-icons-round">person</span></template>
        </el-input>
      </el-form-item>
      <el-form-item label="密码">
        <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password>
          <template #prefix><span class="material-icons-round">lock</span></template>
        </el-input>
      </el-form-item>
      <el-button type="primary" @click="onRegister">注册</el-button>
      <router-link class="link" style="margin-left:12px" to="/login"><span class="material-icons-round">login</span>返回登录</router-link>
    </el-form>
  </el-card>
</template>
<script setup lang="ts">
import { reactive } from 'vue'
import { useUserStore } from '../store/user'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
const form = reactive({ email: '', nickname: '', password: '' })
const user = useUserStore()
const router = useRouter()
async function onRegister() { try { await user.register(form.email, form.password, form.nickname); ElMessage.success('注册成功'); router.push('/') } catch(e:any) { ElMessage.error(e.message) } }
</script>
<style scoped>
.material-icons-round{ color:#9aa0a6 }
.link{ text-decoration:none; display:inline-flex; align-items:center; gap:6px; color: var(--color-primary) }
.el-card :deep(.el-input){ height:44px }
.el-card :deep(.el-input__inner){ padding-left:36px }
.el-card :deep(.el-form-item){ margin-bottom:16px }
@media (max-width: 768px){ .el-card{ width:calc(100vw - 32px); margin:24px auto } }
</style>
