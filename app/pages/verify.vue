<template>
  <div class="card">
    <h1 class="title">Verify Email</h1>
    <p class="subtitle">Enter the 6-digit code sent to your email</p>
    <p class="email-display">{{ email }}</p>
    
    <form @submit.prevent="handleVerify" class="form">
      <div class="code-input-container">
        <input
          v-for="(_, index) in 6"
          :key="index"
          :ref="el => codeInputs[index] = el as HTMLInputElement"
          v-model="codeDigits[index]"
          type="text"
          maxlength="1"
          class="code-input"
          :disabled="isLoading"
          @input="handleInput(index)"
          @keydown="handleKeydown($event, index)"
          @paste="handlePaste"
        />
      </div>
      
      <button type="submit" class="button" :disabled="isLoading || code.length !== 6">
        <span v-if="isLoading">Verifying...</span>
        <span v-else>Login</span>
      </button>
    </form>
    
    <p v-if="error" class="error">{{ error }}</p>
    
    <div class="link-section">
      <p class="link-text">Didn't receive the email?</p>
      <button @click="resendEmail" class="resend-button" :disabled="isLoading">
        Resend
      </button>
    </div>
    
    <div class="back-link">
      <NuxtLink to="/" class="back-button">Back to email</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { signInWithLink, getIdToken, sendEmailLink } = useFirebase()
const { initWeb3Auth, connectWithJWT } = useWeb3Auth()

const email = ref('')
const codeDigits = ref(['', '', '', '', '', ''])
const codeInputs = ref<(HTMLInputElement | null)[]>([])
const isLoading = ref(false)
const error = ref('')

const code = computed(() => codeDigits.value.join(''))

onMounted(async () => {
  email.value = (route.query.email as string) || localStorage.getItem('emailForSignIn') || ''
  
  if (!email.value) {
    router.push('/')
    return
  }

  await initWeb3Auth()

  const currentUrl = window.location.href
  if (currentUrl.includes('oobCode') || currentUrl.includes('apiKey')) {
    await handleEmailLinkSignIn(currentUrl)
  }
})

const handleInput = (index: number) => {
  const value = codeDigits.value[index]
  if (value && index < 5) {
    codeInputs.value[index + 1]?.focus()
  }
}

const handleKeydown = (event: KeyboardEvent, index: number) => {
  if (event.key === 'Backspace' && !codeDigits.value[index] && index > 0) {
    codeInputs.value[index - 1]?.focus()
  }
}

const handlePaste = (event: ClipboardEvent) => {
  event.preventDefault()
  const pastedData = event.clipboardData?.getData('text') || ''
  const digits = pastedData.replace(/\D/g, '').slice(0, 6).split('')
  
  digits.forEach((digit, index) => {
    if (index < 6) {
      codeDigits.value[index] = digit
    }
  })
  
  const focusIndex = Math.min(digits.length, 5)
  codeInputs.value[focusIndex]?.focus()
}

const handleEmailLinkSignIn = async (link: string) => {
  isLoading.value = true
  error.value = ''
  
  try {
    const user = await signInWithLink(email.value, link)
    const idToken = await getIdToken(user)
    
    await connectWithJWT(idToken, email.value)
    
    router.push('/home')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to sign in'
  } finally {
    isLoading.value = false
  }
}

const handleVerify = async () => {
  if (code.value.length !== 6) return
  
  isLoading.value = true
  error.value = ''
  
  try {
    error.value = 'Please click the link in your email to complete sign-in. The 6-digit code is for display purposes.'
  } finally {
    isLoading.value = false
  }
}

const resendEmail = async () => {
  if (!email.value) return
  
  isLoading.value = true
  error.value = ''
  
  try {
    await sendEmailLink(email.value)
    error.value = ''
    alert('Email sent! Check your inbox.')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to resend email'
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
  margin-bottom: 8px;
  text-align: center;
}

.email-display {
  font-size: 14px;
  color: #667eea;
  font-weight: 500;
  margin-bottom: 32px;
  text-align: center;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.code-input-container {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.code-input {
  width: 48px;
  height: 56px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 24px;
  font-weight: 600;
  text-align: center;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.code-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.code-input:disabled {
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
}

.link-section {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
}

.link-text {
  font-size: 14px;
  color: #666;
}

.resend-button {
  background: none;
  border: none;
  color: #667eea;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
}

.resend-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.back-link {
  margin-top: 16px;
  text-align: center;
}

.back-button {
  color: #666;
  font-size: 14px;
  text-decoration: none;
}

.back-button:hover {
  color: #667eea;
}
</style>
