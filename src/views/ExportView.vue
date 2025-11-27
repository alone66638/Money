<template>
  <el-card>
    <el-form inline :model="filter">
      <el-form-item label="日期">
        <el-date-picker v-model="filter.range" type="daterange" />
      </el-form-item>
      <el-form-item label="类型">
        <el-select v-model="filter.type" style="width:120px">
          <el-option label="全部" value="all" />
          <el-option label="收入" value="income" />
          <el-option label="支出" value="expense" />
        </el-select>
      </el-form-item>
      <el-button type="primary" @click="exportCsv">导出 CSV</el-button>
      <el-button @click="exportExcel">导出 Excel</el-button>
    </el-form>
    <div class="mobile-scroll" style="margin-top:12px">
      <el-alert title="提示：移动端建议使用 Excel 导出以获得更好的兼容性" type="info" show-icon />
    </div>
  </el-card>
</template>
<script setup lang="ts">
import dayjs from 'dayjs'
import { reactive } from 'vue'
import { db } from '../utils/db'
import { useUserStore } from '../store/user'
import * as XLSX from 'xlsx'
const user = useUserStore()
const filter = reactive({ range: [] as any, type: 'all' })
function exportCsv(){ const entries = db.entries.list(user.currentUserId || ''); const [start,end] = filter.range || []; const list = entries.filter(e=>{ const okDate = start && end ? dayjs(e.date).isAfter(dayjs(start).subtract(1,'day')) && dayjs(e.date).isBefore(dayjs(end).add(1,'day')) : true ; const okType = filter.type==='all' ? true : e.type===filter.type ; return okDate && okType }).map(e=>({ 日期:e.date, 类型: e.type==='income'?'收入':'支出', 类别:e.categoryId, 金额:(e.amountCent/100).toFixed(2), 备注:e.note || '' })) ; const header = Object.keys(list[0]||{ 日期:'', 类型:'', 类别:'', 金额:'', 备注:'' }).join(',') ; const rows = list.map(r=>Object.values(r).join(',')) ; const blob = new Blob([header+'\n'+rows.join('\n')], { type:'text/csv;charset=utf-8;' }) ; const a = document.createElement('a') ; a.href = URL.createObjectURL(blob) ; a.download = `账目_${dayjs().format('YYYYMMDDHHmmss')}.csv` ; a.click() }
function exportExcel(){ const entries = db.entries.list(user.currentUserId || ''); const [start,end] = filter.range || []; const list = entries.filter(e=>{ const okDate = start && end ? dayjs(e.date).isAfter(dayjs(start).subtract(1,'day')) && dayjs(e.date).isBefore(dayjs(end).add(1,'day')) : true ; const okType = filter.type==='all' ? true : e.type===filter.type ; return okDate && okType }).map(e=>({ 日期:e.date, 类型: e.type==='income'?'收入':'支出', 类别:e.categoryId, 金额:(e.amountCent/100).toFixed(2), 备注:e.note || '' })) ; const ws = XLSX.utils.json_to_sheet(list) ; const wb = XLSX.utils.book_new() ; XLSX.utils.book_append_sheet(wb, ws, '账目') ; XLSX.writeFile(wb, `账目_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`) }
</script>
<style scoped>
.mobile-scroll{ overflow-x:auto }
@media (max-width:768px){ .el-card :deep(.el-form-item){ display:block; margin-bottom:8px } }
</style>
