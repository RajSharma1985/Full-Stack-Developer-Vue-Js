<script setup>
import { ref } from 'vue'
import { api } from '../api'

const receiverId = ref('')
const amount = ref('')
const sending = ref(false)
const error = ref('')

const emit = defineEmits(['sent'])

async function send(){
  error.value = ''
  sending.value = true
  try {
    const res = await api.post('/transactions', {
      receiver_id: Number(receiverId.value),
      amount: amount.value
    }, {
      headers: { 'Idempotency-Key': (crypto).randomUUID() }
    })
    receiverId.value = ''
    amount.value = ''
    emit('sent', res.data.transaction)
  } catch (e) {
    error.value = e?.response?.data?.message ?? 'Transfer failed'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section style="padding:1rem; border:1px solid #e5e7eb; border-radius: 12px;">
    <h2 style="font-weight:600; font-size:1.1rem; margin-bottom:.75rem;">New Transfer</h2>
    <div style="display:flex; flex-direction:column; gap:.5rem;">
      <input v-model="receiverId" type="number" placeholder="Recipient User ID" style="border:1px solid #cbd5e1; border-radius:8px; padding:.5rem" />
      <input v-model="amount" type="number" step="0.01" placeholder="Amount" style="border:1px solid #cbd5e1; border-radius:8px; padding:.5rem" />
      <button :disabled="sending" @click="send" style="padding:.5rem .75rem; border-radius:10px; background:black; color:white;">
        {{ sending ? 'Sending…' : 'Send' }}
      </button>
      <p v-if="error" style="color:#b91c1c; font-size:.9rem">{{ error }}</p>
    </div>
  </section>
</template>
