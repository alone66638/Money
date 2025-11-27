<template>
  <el-card>
    <el-row align="middle" justify="space-between" style="margin-bottom:12px">
      <el-text style="font-weight:600">预算设置</el-text>
      <el-select v-model="month" style="width:160px">
        <el-option v-for="m in months" :key="m" :label="m" :value="m" />
      </el-select>
    </el-row>
    <div class="mobile-scroll">
      <el-table :data="rows" style="width:100%;min-width:720px">
      <el-table-column label="类别" prop="name" />
      <el-table-column label="预算">
        <template #default="{row}"><el-input v-model="row.limit" placeholder="0.00" /></template>
      </el-table-column>
      <el-table-column label="提醒" width="120">
        <template #default="{row}"><el-switch v-model="row.alerts" /></template>
      </el-table-column>
      <el-table-column label="状态" width="160">
        <template #default="{row}">
          <el-space>
            <span v-if="row.status==='ok'" class="material-icons-round" style="color:#20BF6B">check_circle</span>
            <span v-else class="material-icons-round" style="color:#FF6B6B">error</span>
            <el-text>{{ row.statusText }}</el-text>
          </el-space>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="140">
        <template #default="{row}"><el-button type="primary" text @click="saveRow(row)">保存</el-button></template>
      </el-table-column>
      </el-table>
    </div>
  </el-card>
</template>
<script setup lang="ts">
import dayjs from 'dayjs'
import { ref, computed } from 'vue'
import { db, presetCategories } from '../utils/db'
import { useUserStore } from '../store/user'
import { toCent } from '../utils/currency'
import { ElMessage } from 'element-plus'
const user = useUserStore()
const month = ref(dayjs().format('YYYY-MM'))
const months = Array.from({length:12}).map((_,i)=>dayjs().subtract(i,'month').format('YYYY-MM'))
const cats = [...presetCategories(), ...db.categories.list(user.currentUserId || '')]
const rows = computed(()=>cats.map(c=>{ const budgets = db.budgets.list(user.currentUserId || ''); const b = budgets.find(x=>x.categoryId===c.id && x.month===month.value); const total = db.entries.list(user.currentUserId || '').filter(e=>e.categoryId===c.id && e.type==='expense' && e.date.startsWith(month.value)).reduce((s,e)=>s+e.amountCent,0); const status = b && total>b.limitCent ? 'over' : 'ok'; return { categoryId:c.id, name:c.name, limit: b? (b.limitCent/100).toFixed(2) : '', alerts: b ? b.alertsEnabled : true, status, statusText: status==='ok'?'正常':'超支' } }))
function saveRow(row:any){ db.budgets.upsert(user.currentUserId || '', { categoryId: row.categoryId, month: month.value, limitCent: toCent(parseFloat(row.limit||'0')), alertsEnabled: row.alerts }); ElMessage.success('已保存') }
</script>
<style scoped>
.mobile-scroll{ overflow-x:auto }
</style>
