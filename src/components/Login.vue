<script setup>
import { ref } from 'vue'
import { api } from '../api'

const email = ref('')
const password = ref('')
const name = ref('')
const isLogin = ref(true)
const error = ref('')

const emit = defineEmits(['logged-in'])

async function submit() {
  error.value = ''
  try {
    if (isLogin.value) {
      const res = await api.post('/auth/login', { email: email.value, password: password.value })
      localStorage.setItem('token', res.data.token)
    } else {
      const res = await api.post('/auth/register', { name: name.value || 'Guest', email: email.value, password: password.value })
      localStorage.setItem('token', res.data.token)
    }
    emit('logged-in')
  } catch (e) {
    error.value = e?.response?.data?.message || 'Failed'
  }
}
</script>

<template>
  <section style="padding:1rem; border:1px solid #e5e7eb; border-radius: 12px;">
    <h2 style="font-weight:600">{{ isLogin ? 'Login' : 'Register' }}</h2>
    <div style="display:flex; flex-direction:column; gap:.5rem; margin-top:.5rem">
      <input v-if="!isLogin" v-model="name" placeholder="Name" style="border:1px solid #cbd5e1; border-radius:8px; padding:.5rem" />
      <input v-model="email" placeholder="Email" style="border:1px solid #cbd5e1; border-radius:8px; padding:.5rem" />
      <input v-model="password" type="password" placeholder="Password" style="border:1px solid #cbd5e1; border-radius:8px; padding:.5rem" />
      <button @click="submit" style="padding:.5rem .75rem; border-radius:10px; background:black; color:white;">Submit</button>
      <p v-if="error" style="color:#b91c1c; font-size:.9rem">{{ error }}</p>
      <button @click="isLogin = !isLogin" style="padding:.35rem .6rem; border-radius:8px; border:1px solid #e5e7eb; background:#f8fafc">
        Switch to {{ isLogin ? 'Register' : 'Login' }}
      </button>
      <button @click="() => window.location.hash = '#/app'" style="padding:.35rem .6rem; border-radius:8px; border:1px solid #e5e7eb; background:#f8fafc">
        Continue to App
      </button>
    </div>
  </section>
</template>
