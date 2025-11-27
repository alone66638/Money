<template>
  <el-card style="max-width:560px;margin:0 auto">
    <el-form :model="form">
      <el-form-item label="昵称"><el-input v-model="form.nickname" /></el-form-item>
      <el-form-item label="新密码"><el-input v-model="form.password" type="password" show-password /></el-form-item>
      <el-button type="primary" @click="save">保存</el-button>
      <el-button type="danger" @click="logout" style="margin-left:8px">退出登录</el-button>
    </el-form>
  </el-card>
</template>
<script setup lang="ts">
import { reactive } from 'vue'
import { useUserStore } from '../store/user'
import { ElMessage } from 'element-plus'
const user = useUserStore()
const form = reactive({ nickname:'', password:'' })
async function save(){ try{ await user.updateProfile({ nickname: form.nickname || undefined, password: form.password || undefined }); ElMessage.success('已保存') }catch(e:any){ ElMessage.error(e.message) } }
function logout(){ user.logout(); location.href='/login' }
</script>
