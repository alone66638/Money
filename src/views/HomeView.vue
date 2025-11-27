<template>
  <el-row :gutter="16" class="grid">
    <el-col :xs="24" :md="12">
      <el-card class="panel">
        <el-row align="middle" justify="space-between">
          <el-text style="font-weight:600">数据概览</el-text>
          <el-button type="primary" @click="showQuick = true"><span class="material-icons-round">add</span> 快速记账</el-button>
        </el-row>
        <div class="chart" ref="pieRef"></div>
      </el-card>
    </el-col>
    <el-col :xs="24" :md="12">
      <el-card class="panel">
        <el-text style="font-weight:600">日期趋势</el-text>
        <div class="chart" ref="barRef"></div>
      </el-card>
    </el-col>
  </el-row>
  <el-row :gutter="16" class="grid">
    <el-col :xs="24" :md="12">
      <el-card class="panel">
        <el-text style="font-weight:600">近期记录</el-text>
        <el-timeline>
          <el-timeline-item v-for="e in recent" :key="e.id" :timestamp="e.date">
            <el-space>
              <el-tag :type="e.type==='income'?'success':'danger'">{{ e.type==='income'?'收入':'支出' }}</el-tag>
              <el-text>{{ categoryName(e.categoryId) }} · ￥{{ amount(e.amountCent) }}</el-text>
            </el-space>
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </el-col>
    <el-col :xs="24" :md="12">
      <el-card class="panel">
        <el-row align="middle" justify="space-between">
          <el-text style="font-weight:600">AI 建议</el-text>
          <el-button text @click="refreshAdvice">刷新</el-button>
        </el-row>
        <el-empty v-if="adviceList.length===0" description="沉淀 ≥ 1 个月后生成"></el-empty>
        <el-collapse v-else>
          <el-collapse-item v-for="a in adviceList" :key="a.id" :title="a.month">
            <el-space direction="vertical" alignment="flex-start">
              <el-tag type="success">亮点</el-tag>
              <el-text v-for="h in a.highlights" :key="h">{{ h }}</el-text>
              <el-tag type="danger">待优化</el-tag>
              <el-text v-for="i in a.improvements" :key="i">{{ i }}</el-text>
            </el-space>
          </el-collapse-item>
        </el-collapse>
      </el-card>
    </el-col>
  </el-row>

  <el-dialog v-model="showQuick" title="快速记账">
    <el-form :model="quick">
      <el-radio-group v-model="quick.type">
        <el-radio-button label="expense">支出</el-radio-button>
        <el-radio-button label="income">收入</el-radio-button>
      </el-radio-group>
      <el-form-item label="金额">
        <el-input v-model="quick.amount" placeholder="0.00" />
      </el-form-item>
      <el-form-item label="类别">
        <el-select v-model="quick.categoryId" style="width:100%">
          <el-option v-for="c in cats" :key="c.id" :label="c.name" :value="c.id">
            <span class="material-icons-round" :style="{color:c.color,marginRight:'6px'}">{{ c.iconKey }}</span>{{ c.name }}
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="quick.note" />
      </el-form-item>
      <el-form-item label="凭证照片">
        <el-upload :on-change="onQuickUpload" :auto-upload="false" :show-file-list="false" accept="image/*">
          <el-button>选择图片</el-button>
        </el-upload>
        <el-image v-if="quick.preview" :src="quick.preview" style="margin-top:8px" fit="cover" :preview-src-list="[quick.preview]" />
      </el-form-item>
      <el-button type="primary" @click="addQuick">保存</el-button>
    </el-form>
  </el-dialog>
  <button class="fab" @click="showQuick=true"><span class="material-icons-round">add</span></button>
</template>
<script setup lang="ts">
import * as echarts from 'echarts'
import { ref, onMounted, computed, reactive } from 'vue'
import { useUserStore } from '../store/user'
import { db, presetCategories, type Entry } from '../utils/db'
import dayjs from 'dayjs'
import { toCent, fromCent } from '../utils/currency'
import { ElMessage, ElMessageBox } from 'element-plus'
import { saveReceipt, getReceiptUrl } from '../utils/attachments'
const user = useUserStore()
const pieRef = ref<HTMLDivElement>()
const barRef = ref<HTMLDivElement>()
const entries = computed(() => db.entries.list(user.currentUserId || ''))
const cats = db.categories.list(user.currentUserId || '')
const recent = computed(() => entries.value.slice().sort((a,b)=>dayjs(b.date).valueOf()-dayjs(a.date).valueOf()).slice(0,6))
const adviceList = computed(() => db.advice.list(user.currentUserId || ''))
function categoryName(id:string){ const all = [...presetCategories(), ...db.categories.list(user.currentUserId || '')]; return all.find(c=>c.id===id)?.name || '未知' }
function amount(c:number){ return fromCent(c) }
function renderPie(){ const data = Object.create(null) as Record<string, number>; entries.value.forEach(e=>{ const key=e.categoryId; data[key]=(data[key]||0)+e.amountCent*(e.type==='expense'?1:-1) }); const series = Object.entries(data).map(([k,v])=>({ name: categoryName(k), value: Math.abs(v)/100 })) ; const chart = echarts.init(pieRef.value!); chart.setOption({ tooltip:{}, series:[{ type:'pie', radius:['40%','70%'], data:series }] }) }
function renderBar(){ const byDate = Object.create(null) as Record<string,{income:number;expense:number}>; entries.value.forEach(e=>{ const d=e.date; byDate[d]=byDate[d]||{income:0,expense:0}; byDate[d][e.type]+=e.amountCent }); const labels = Object.keys(byDate).sort(); const income = labels.map(d=>byDate[d].income/100); const expense = labels.map(d=>byDate[d].expense/100); const chart = echarts.init(barRef.value!); chart.setOption({ tooltip:{}, xAxis:{ type:'category', data:labels }, yAxis:{ type:'value' }, series:[{ name:'收入', type:'bar', data:income, color:'#20BF6B' }, { name:'支出', type:'bar', data:expense, color:'#FF6B6B' }] }) }
onMounted(()=>{ renderPie(); renderBar() })
const showQuick = ref(false)
const quick = reactive({ type:'expense' as 'income'|'expense', amount:'', categoryId: cats[0]?.id || '', note:'', receiptId:'', preview:'' })
async function onQuickUpload(file:any){ const f = file.raw as File; const id = await saveReceipt(f); quick.receiptId = id; quick.preview = await getReceiptUrl(id) }
function addQuick(){ const v = parseFloat(quick.amount||'0'); if(!v || !quick.categoryId){ ElMessage.error('请输入金额与类别'); return } ; const date = dayjs().format('YYYY-MM-DD'); const id = db.entries.create(user.currentUserId || '', { type: quick.type, amountCent: toCent(v), currency: 'CNY', date, categoryId: quick.categoryId, note: quick.note, receiptUrl: quick.receiptId || undefined }); showQuick.value=false; ElMessage.success('已保存'); renderPie(); renderBar(); const month = dayjs(date).format('YYYY-MM'); const budgets = db.budgets.list(user.currentUserId || ''); const b = budgets.find(x=>x.categoryId===quick.categoryId && x.month===month); if(b && b.alertsEnabled){ const total = db.entries.list(user.currentUserId || '').filter(e=>e.categoryId===quick.categoryId && e.type==='expense' && e.date.startsWith(month)).reduce((s,e)=>s+e.amountCent,0); if(total > b.limitCent){ ElMessageBox.alert('已超出该品类预算，请合理安排支出', '预算提醒', { type: 'warning' }) } } }
function refreshAdvice(){ ElMessage.info('建议将在沉淀满 1 个月后生成') }
</script>
<style scoped>
.grid{margin-top:8px}
.panel{background:#fff; border:1px solid #eef2f7}
.chart{height:300px}
.fab{position:fixed;right:24px;bottom:24px;width:56px;height:56px;border-radius:50%;background:var(--color-primary);color:white;border:none;box-shadow:0 6px 16px rgba(0,0,0,.15);display:flex;align-items:center;justify-content:center;cursor:pointer}
.fab:hover{filter:brightness(1.05)}
</style>
