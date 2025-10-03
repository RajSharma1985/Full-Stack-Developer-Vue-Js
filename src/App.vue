<script setup>
import { ref, onMounted } from 'vue'
import { api } from './api'
import { makeEcho } from './echo'
import TransferForm from './components/TransferForm.vue'
import Login from './components/Login.vue'

const me = ref(null)
const balance = ref('0.00')
const transactions = ref([])
const loading = ref(false)
const view = ref(window.location.hash || '#/login')
let echo = null

function setViewFromHash(){ view.value = window.location.hash || '#/login' }
window.addEventListener('hashchange', setViewFromHash)

async function loadApp() {
  loading.value = true
  try {
    const meRes = await api.get('/auth/me')
    me.value = meRes.data
    const res = await api.get('/transactions')
    balance.value = res.data.balance
    transactions.value = res.data.transactions.data

    const token = localStorage.getItem('token')
    echo = makeEcho(token)
    echo.private(`user.${me.value.id}`).listen('.transfer.completed', (payload) => {
      transactions.value.unshift(payload)
      refreshBalance()
    })
  } finally {
    loading.value = false
  }
}

async function refreshBalance(){
  const res = await api.get('/transactions')
  balance.value = res.data.balance
}

function onLoggedIn() {
  window.location.hash = '#/app'
  loadApp()
}

onMounted(() => {
  if (view.value === '#/app') {
    loadApp()
  }
})
</script>

<template>
  <main style="max-width: 760px; margin: 2rem auto; padding: 1rem; font-family: system-ui, sans-serif;">
    <template v-if="view !== '#/app'">
      <Login @logged-in="onLoggedIn" />
    </template>
    <template v-else>
      <section style="padding:1rem; border:1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="font-weight:600; font-size:1.1rem;">Current Balance</h2>
        <p style="font-size:2rem; margin-top: .25rem">{{ Number(balance).toFixed(2) }}</p>
        <button @click="() => { localStorage.removeItem('token'); window.location.hash = '#/login' }"
                style="margin-top:.5rem; padding:.35rem .6rem; border-radius:8px; border:1px solid #e5e7eb; background:#f8fafc">
          Logout
        </button>
      </section>

      <TransferForm @sent="(tx)=>transactions.unshift(tx)" style="margin-top:1rem" />

      <section style="padding:1rem; border:1px solid #e5e7eb; border-radius: 12px; margin-top:1rem;">
        <h2 style="font-weight:600; font-size:1.1rem; margin-bottom:.75rem;">Transactions</h2>
        <div v-if="loading">Loading…</div>
        <ul v-else style="display:flex; flex-direction:column; gap:.5rem">
          <li v-for="t in transactions" :key="t.id" style="border:1px solid #e5e7eb; border-radius:10px; padding:.75rem;">
            <div style="font-size:.8rem; color:#475569">#{{ t.id }} • {{ new Date(t.created_at).toLocaleString() }}</div>
            <div style="font-weight:600">Amount: {{ t.amount }} | Fee: {{ t.commission_fee }}</div>
            <div>From: {{ t.sender_id }} → To: {{ t.receiver_id }}</div>
          </li>
        </ul>
      </section>
    </template>
  </main>
</template>
