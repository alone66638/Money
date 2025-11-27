<template>
  <el-config-provider :button="{autoInsertSpace:true}">
    <el-container style="height:100%">
      <el-header height="64px" class="app-header">
        <div class="brand"><span class="material-icons-round">account_balance_wallet</span><span>个人记账</span></div>
        <nav class="nav">
          <router-link class="nav-item" to="/">首页</router-link>
          <router-link class="nav-item" to="/records">记录</router-link>
          <router-link class="nav-item" to="/categories">类别</router-link>
          <router-link class="nav-item" to="/budgets">预算</router-link>
          <router-link class="nav-item" to="/advice">AI建议</router-link>
          <router-link class="nav-item" to="/export">导出</router-link>
          <router-link class="nav-item" to="/profile">我的</router-link>
        </nav>
        <el-button class="menu-btn" text @click="showMenu=true"><span class="material-icons-round">menu</span></el-button>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-config-provider>
  <el-backtop :right="24" :bottom="24" />
  <el-drawer v-model="showMenu" direction="ltr" size="240px">
    <div class="drawer-links">
      <router-link @click="showMenu=false" to="/">首页</router-link>
      <router-link @click="showMenu=false" to="/records">记录</router-link>
      <router-link @click="showMenu=false" to="/categories">类别</router-link>
      <router-link @click="showMenu=false" to="/budgets">预算</router-link>
      <router-link @click="showMenu=false" to="/advice">AI建议</router-link>
      <router-link @click="showMenu=false" to="/export">导出</router-link>
      <router-link @click="showMenu=false" to="/profile">我的</router-link>
    </div>
  </el-drawer>
  <div class="mobile-bar">
    <router-link to="/" class="mobile-item"><span class="material-icons-round">home</span><span>首页</span></router-link>
    <router-link to="/records" class="mobile-item"><span class="material-icons-round">list_alt</span><span>记录</span></router-link>
    <router-link to="/categories" class="mobile-item"><span class="material-icons-round">category</span><span>类别</span></router-link>
    <router-link to="/budgets" class="mobile-item"><span class="material-icons-round">pie_chart</span><span>预算</span></router-link>
    <router-link to="/export" class="mobile-item"><span class="material-icons-round">download</span><span>导出</span></router-link>
    <router-link to="/profile" class="mobile-item"><span class="material-icons-round">person</span><span>我的</span></router-link>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const showMenu = ref(false)
</script>

<style scoped>
.app-header{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(90deg,#ffffff, #f4fbff); border-bottom:1px solid #eee}
.brand{display:flex;align-items:center;gap:8px;font-weight:700;color:var(--color-primary); font-size:18px}
.nav{display:flex;gap:8px}
.nav-item{padding:8px 12px;border-radius:10px;color:#374151;background:#fff;border:1px solid #e5e7eb}
.nav-item.router-link-active{color:#0b69ff;border-color:#cfe3ff;background:#edf6ff}
.menu-btn{display:none}
.drawer-links{display:flex;flex-direction:column;gap:12px}
.el-main{padding-bottom:0}
.mobile-bar{position:fixed;left:0;right:0;bottom:0;height:60px;background:#fff;border-top:1px solid #eee;display:none;justify-content:space-around;align-items:center}
.mobile-item{display:flex;flex-direction:column;align-items:center;color:#555;font-size:12px}
.mobile-item .material-icons-round{font-size:22px}
@media (max-width: 768px){ .mobile-bar{display:flex} .nav{display:none} .menu-btn{display:inline-flex} .el-main{ padding-bottom:64px } }
</style>
