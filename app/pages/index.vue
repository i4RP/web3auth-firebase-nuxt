<template>
  <div class="card">
    <h1 class="title">Welcome</h1>
    <p class="subtitle">Sign in with your email to get started</p>
    
    <form @submit.prevent="handleSubmit" class="form">
      <div class="input-group">
        <label for="email" class="label">Email Address</label>
        <input
          id="email"
          v-model="email"
          type="email"
          placeholder="Enter your email"
          class="input"
          required
          :disabled="isLoading"
        />
      </div>
      
      <button type="submit" class="button" :disabled="isLoading || !email">
        <span v-if="isLoading">Sending...</span>
        <span v-else>Next</span>
      </button>
    </form>
    
    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="success" class="success">{{ success }}</p>
  </div>
</template>

<script setup lang="ts">
const { sendEmailLink } = useFirebase()
const router = useRouter()

const email = ref('')
const isLoading = ref(false)
const error = ref('')
const success = ref('')

const handleSubmit = async () => {
  if (!email.value) return
  
  isLoading.value = true
  error.value = ''
  success.value = ''
  
  try {
    await sendEmailLink(email.value)
    success.value = 'Check your email for the sign-in link!'
    setTimeout(() => {
      router.push(`/verify?email=${encodeURIComponent(email.value)}`)
    }, 2000)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to send email'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.card {
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  max-width: 400px;
  width: 100%;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 8px;
  text-align: center;
}

.subtitle {
  font-size: 14px;
  color: #666;
  margin-bottom: 32px;
  text-align: center;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.input {
  padding: 14px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 16px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}

.button {
  padding: 14px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: #e74c3c;
  font-size: 14px;
  text-align: center;
  margin-top: 16px;
}

.success {
  color: #27ae60;
  font-size: 14px;
  text-align: center;
  margin-top: 16px;
}
</style>
