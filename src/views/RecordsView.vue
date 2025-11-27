<template>
  <el-card>
    <el-form inline :model="filter">
      <el-form-item label="日期">
        <el-date-picker v-model="filter.range" type="daterange" range-separator="至" start-placeholder="开始" end-placeholder="结束" />
      </el-form-item>
      <el-space>
        <el-button text @click="setToday">今日</el-button>
        <el-button text @click="setYesterday">昨日</el-button>
        <el-button text @click="setThisWeek">本周</el-button>
        <el-button text @click="setThisMonth">本月</el-button>
      </el-space>
      <el-form-item label="类型">
        <el-select v-model="filter.type" style="width:120px">
          <el-option label="全部" value="all" />
          <el-option label="收入" value="income" />
          <el-option label="支出" value="expense" />
        </el-select>
      </el-form-item>
      <el-form-item label="类别">
        <el-select v-model="filter.categoryIds" multiple style="min-width:200px">
          <el-option v-for="c in cats" :key="c.id" :label="c.name" :value="c.id">
            <span class="material-icons-round" :style="{color:c.color,marginRight:'6px'}">{{ c.iconKey }}</span>{{ c.name }}
          </el-option>
        </el-select>
      </el-form-item>
      <el-button type="primary" @click="apply">筛选</el-button>
    </el-form>

    <div class="mobile-scroll">
      <el-table :data="filtered" style="width:100%;min-width:720px;margin-top:12px">
      <el-table-column label="日期" prop="date" width="110" />
      <el-table-column label="类型" width="80">
        <template #default="{row}"><el-tag :type="row.type==='income'?'success':'danger'">{{ row.type==='income'?'收入':'支出' }}</el-tag></template>
      </el-table-column>
      <el-table-column label="类别" width="140">
        <template #default="{row}"><el-space><span class="material-icons-round" :style="{color:categoryColor(row.categoryId)}">{{ categoryIcon(row.categoryId) }}</span>{{ categoryName(row.categoryId) }}</el-space></template>
      </el-table-column>
      <el-table-column label="金额">
        <template #default="{row}">￥{{ amount(row.amountCent) }}</template>
      </el-table-column>
      <el-table-column label="备注" prop="note" />
      <el-table-column label="凭证" width="120">
        <template #default="{row}">
          <el-button v-if="row.receiptUrl" text type="primary" @click="viewReceipt(row)">查看</el-button>
          <el-text v-else type="info">无</el-text>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="{row}">
          <el-button text type="primary" @click="editRow(row)">编辑</el-button>
          <el-button text type="danger" @click="removeRow(row)">删除</el-button>
        </template>
      </el-table-column>
      </el-table>
    </div>
  </el-card>

  <el-dialog v-model="showEdit" title="编辑条目">
    <el-form :model="edit">
      <el-radio-group v-model="edit.type">
        <el-radio-button label="expense">支出</el-radio-button>
        <el-radio-button label="income">收入</el-radio-button>
      </el-radio-group>
      <el-form-item label="金额">
        <el-input v-model="edit.amount" />
      </el-form-item>
      <el-form-item label="日期">
        <el-date-picker v-model="edit.date" type="date" />
      </el-form-item>
      <el-form-item label="类别">
        <el-select v-model="edit.categoryId" style="width:100%">
          <el-option v-for="c in cats" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="edit.note" />
      </el-form-item>
      <el-form-item label="凭证照片">
        <el-upload :on-change="onUpload" :auto-upload="false" :show-file-list="false" accept="image/*">
          <el-button>选择图片</el-button>
        </el-upload>
        <el-image v-if="edit.receiptPreview" :src="edit.receiptPreview" style="margin-top:8px" fit="cover" :preview-src-list="[edit.receiptPreview]" />
      </el-form-item>
      <el-button type="primary" @click="saveEdit">保存</el-button>
    </el-form>
  </el-dialog>
</template>
<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import dayjs from 'dayjs'
import { db, presetCategories, type Entry } from '../utils/db'
import { useUserStore } from '../store/user'
import { fromCent, toCent } from '../utils/currency'
import { ElMessage, ElMessageBox } from 'element-plus'
import { saveReceipt, getReceiptUrl } from '../utils/attachments'
const user = useUserStore()
const cats = db.categories.list(user.currentUserId || '')
const entries = computed(()=>db.entries.list(user.currentUserId || ''))
const filter = reactive({ range: [] as any, type: 'all', categoryIds: [] as string[] })
const filtered = ref(entries.value)
function categoryName(id:string){ const all=[...presetCategories(), ...db.categories.list(user.currentUserId || '')]; return all.find(c=>c.id===id)?.name || '未知' }
function categoryIcon(id:string){ const all=[...presetCategories(), ...db.categories.list(user.currentUserId || '')]; return all.find(c=>c.id===id)?.iconKey || 'label' }
function categoryColor(id:string){ const all=[...presetCategories(), ...db.categories.list(user.currentUserId || '')]; return all.find(c=>c.id===id)?.color || '#999' }
function amount(c:number){ return fromCent(c) }
function setToday(){ const d = dayjs(); filter.range = [d.toDate(), d.toDate()]; apply() }
function setYesterday(){ const d = dayjs().subtract(1,'day'); filter.range = [d.toDate(), d.toDate()]; apply() }
function setThisWeek(){ const s = dayjs().startOf('week'); const e = dayjs().endOf('week'); filter.range = [s.toDate(), e.toDate()]; apply() }
function setThisMonth(){ const s = dayjs().startOf('month'); const e = dayjs().endOf('month'); filter.range = [s.toDate(), e.toDate()]; apply() }
function apply(){ const [start,end] = filter.range || []; filtered.value = entries.value.filter(e=>{
  const okDate = start && end ? dayjs(e.date).isAfter(dayjs(start).subtract(1,'day')) && dayjs(e.date).isBefore(dayjs(end).add(1,'day')) : true
  const okType = filter.type==='all' ? true : e.type===filter.type
  const okCat = filter.categoryIds.length ? filter.categoryIds.includes(e.categoryId) : true
  return okDate && okType && okCat
}) }
const showEdit = ref(false)
const edit = reactive({ id:'', type:'expense' as 'income'|'expense', amount:'', date: dayjs().format('YYYY-MM-DD'), categoryId: cats[0]?.id || '', note:'', receiptId:'', receiptPreview:'' })
function editRow(row:Entry){ showEdit.value=true; edit.id=row.id; edit.type=row.type; edit.amount=fromCent(row.amountCent); edit.date=row.date; edit.categoryId=row.categoryId; edit.note=row.note || '' }
function onUpload(file:any){ const f = file.raw as File; saveReceipt(f).then(async id=>{ edit.receiptId=id; edit.receiptPreview = await getReceiptUrl(id) }) }
function saveEdit(){ const date = typeof edit.date==='string'? edit.date : dayjs(edit.date).format('YYYY-MM-DD'); db.entries.update(user.currentUserId || '', edit.id, { type: edit.type, amountCent: toCent(edit.amount), date, categoryId: edit.categoryId, note: edit.note, receiptUrl: edit.receiptId }); showEdit.value=false; apply(); ElMessage.success('已保存'); const month = dayjs(date).format('YYYY-MM'); const budgets = db.budgets.list(user.currentUserId || ''); const b = budgets.find(x=>x.categoryId===edit.categoryId && x.month===month); if(b && b.alertsEnabled){ const total = db.entries.list(user.currentUserId || '').filter(e=>e.categoryId===edit.categoryId && e.type==='expense' && e.date.startsWith(month)).reduce((s,e)=>s+e.amountCent,0); if(total > b.limitCent){ ElMessageBox.alert('已超出该品类预算，请合理安排支出', '预算提醒', { type: 'warning' }) } } }
async function viewReceipt(row:Entry){ if(!row.receiptUrl) return; const url = await getReceiptUrl(row.receiptUrl); const w = window.open(url, '_blank'); if(!w) ElMessage.error('无法打开凭证') }
function removeRow(row:Entry){ db.entries.remove(user.currentUserId || '', row.id); apply(); ElMessage.success('已删除') }
</script>
<style scoped>
.mobile-scroll{ overflow-x:auto }
@media (max-width:768px){ .el-dialog{ width:calc(100vw - 32px) } }
</style>
