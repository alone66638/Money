<template>
  <el-card>
    <el-row justify="space-between" align="middle" style="margin-bottom:12px">
      <el-text style="font-weight:600">类别管理</el-text>
      <el-button type="primary" @click="showAdd=true"><span class="material-icons-round">add</span> 添加类别</el-button>
    </el-row>
    <div class="mobile-scroll">
      <el-table :data="allCats" style="width:100%;min-width:720px">
      <el-table-column label="类型" width="100">
        <template #default="{row}"><el-tag :type="row.type==='income'?'success':'info'">{{ row.type==='income'?'收入':'支出' }}</el-tag></template>
      </el-table-column>
      <el-table-column label="图标" width="80">
        <template #default="{row}"><span class="material-icons-round" :style="{color:row.color}">{{ row.iconKey }}</span></template>
      </el-table-column>
      <el-table-column label="名称" prop="name" />
      <el-table-column label="颜色" width="120">
        <template #default="{row}"><el-color-picker v-model="row.color" @change="onColor(row)" /></template>
      </el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="{row}">
          <el-button text type="primary" @click="editRow(row)">编辑</el-button>
          <el-button text type="danger" :disabled="!row.ownerUserId" @click="removeRow(row)">删除</el-button>
        </template>
      </el-table-column>
      </el-table>
    </div>
  </el-card>

  <el-dialog v-model="showAdd" title="添加类别">
    <el-form :model="form">
      <el-radio-group v-model="form.type">
        <el-radio-button label="expense">支出</el-radio-button>
        <el-radio-button label="income">收入</el-radio-button>
      </el-radio-group>
      <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
      <el-form-item label="图标">
        <el-select v-model="form.iconKey" style="width:100%">
          <el-option v-for="i in icons" :key="i" :label="i" :value="i">
            <span class="material-icons-round" style="margin-right:6px">{{ i }}</span>{{ i }}
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="颜色"><el-color-picker v-model="form.color" /></el-form-item>
      <el-button type="primary" @click="saveAdd">保存</el-button>
    </el-form>
  </el-dialog>

  <el-dialog v-model="showEdit" title="编辑类别">
    <el-form :model="form">
      <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
      <el-form-item label="图标">
        <el-select v-model="form.iconKey" style="width:100%">
          <el-option v-for="i in icons" :key="i" :label="i" :value="i">
            <span class="material-icons-round" style="margin-right:6px">{{ i }}</span>{{ i }}
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="颜色"><el-color-picker v-model="form.color" /></el-form-item>
      <el-button type="primary" @click="saveEdit">保存</el-button>
    </el-form>
  </el-dialog>
</template>
<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { db, presetCategories, type Category } from '../utils/db'
import { useUserStore } from '../store/user'
import { ElMessage } from 'element-plus'
const user = useUserStore()
const customCats = ref(db.categories.list(user.currentUserId || ''))
const allCats = computed(()=>[...presetCategories(), ...customCats.value])
const showAdd = ref(false)
const showEdit = ref(false)
const form = reactive({ id:'', type:'expense' as 'income'|'expense', name:'', iconKey:'shopping_bag', color:'#A55EEA' })
const icons = ['restaurant','directions_car','shopping_bag','home','payments','savings','local_mall','local_cafe','credit_card','card_travel']
function onColor(row:Category){ if(!row.ownerUserId) return; db.categories.update(user.currentUserId || '', row.id, { color: row.color }); ElMessage.success('颜色已更新') }
function saveAdd(){ if(!form.name){ ElMessage.error('请输入名称'); return } ; const id = db.categories.create(user.currentUserId || '', { type: form.type, name: form.name, iconKey: form.iconKey, color: form.color }); customCats.value = db.categories.list(user.currentUserId || ''); showAdd.value=false; ElMessage.success('已添加') }
function editRow(row:Category){ if(!row.ownerUserId){ ElMessage.info('预设类别不可编辑名称'); return }; showEdit.value=true; form.id=row.id; form.name=row.name; form.iconKey=row.iconKey; form.color=row.color }
function saveEdit(){ db.categories.update(user.currentUserId || '', form.id, { name: form.name, iconKey: form.iconKey, color: form.color }); customCats.value = db.categories.list(user.currentUserId || ''); showEdit.value=false; ElMessage.success('已保存') }
function removeRow(row:Category){ if(!row.ownerUserId) return; db.categories.remove(user.currentUserId || '', row.id); customCats.value = db.categories.list(user.currentUserId || ''); ElMessage.success('已删除') }
</script>
<style scoped>
.mobile-scroll{ overflow-x:auto }
</style>
