<template>
  <el-card>
    <el-row justify="space-between" align="middle" style="margin-bottom:12px">
      <el-text style="font-weight:600">智能建议</el-text>
      <el-button text @click="recompute">重新计算</el-button>
    </el-row>
    <el-empty v-if="list.length===0" description="沉淀 ≥ 1 个月后生成"></el-empty>
    <el-collapse v-else>
      <el-collapse-item v-for="a in list" :key="a.id" :title="a.month">
        <el-space direction="vertical" alignment="flex-start">
          <el-tag type="success">亮点</el-tag>
          <el-text v-for="h in a.highlights" :key="h">{{ h }}</el-text>
          <el-tag type="danger">待优化</el-tag>
          <el-text v-for="i in a.improvements" :key="i">{{ i }}</el-text>
        </el-space>
      </el-collapse-item>
    </el-collapse>
  </el-card>
</template>
<script setup lang="ts">
import dayjs from 'dayjs'
import { db } from '../utils/db'
import { useUserStore } from '../store/user'
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
const user = useUserStore()
const list = computed(()=>db.advice.list(user.currentUserId || ''))
function recompute(){ const entries = db.entries.list(user.currentUserId || '')
  if(entries.length===0){ ElMessage.info('暂无数据'); return }
  const first = entries.map(e=>e.date).sort()[0]
  if(dayjs().diff(dayjs(first),'day')<30){ ElMessage.info('数据不足 1 个月'); return }
  const month = dayjs().format('YYYY-MM')
  const expenseByCat: Record<string, number> = {}
  const incomeTotal = entries.filter(e=>e.type==='income' && e.date.startsWith(month)).reduce((s,e)=>s+e.amountCent,0)
  entries.filter(e=>e.type==='expense' && e.date.startsWith(month)).forEach(e=>{ expenseByCat[e.categoryId]=(expenseByCat[e.categoryId]||0)+e.amountCent })
  const top = Object.entries(expenseByCat).sort((a,b)=>b[1]-a[1])[0]
  const highlights = [] as string[]
  const improvements = [] as string[]
  if(top){ const saved = (top[1]*0.2/100).toFixed(2); improvements.push(`本月高占比消费类别建议控制，预计可节省 ￥${saved}`) }
  if(incomeTotal>0){ const suggest = (incomeTotal*0.05/100).toFixed(2); highlights.push(`交通支出建议控制在月收入 5% ≈ ￥${suggest}`) }
  db.advice.save(user.currentUserId || '', { month, highlights, improvements })
  ElMessage.success('已生成')
}
</script>
