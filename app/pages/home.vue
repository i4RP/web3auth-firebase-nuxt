<template>
  <div class="card">
    <div class="success-icon">
      <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
    </div>
    
    <h1 class="title">Login Complete!</h1>
    <p class="subtitle">Your wallet has been created successfully</p>
    
    <div class="info-section">
      <div class="info-item">
        <label class="info-label">Email</label>
        <div class="info-value">{{ userEmail || 'Loading...' }}</div>
      </div>
      
      <div class="info-item">
        <label class="info-label">Wallet Address</label>
        <div class="info-value address">
          <span>{{ formatAddress(walletAddress) }}</span>
          <button @click="copyAddress" class="copy-button" title="Copy address">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
    
    <button @click="handleLogout" class="logout-button" :disabled="isLoading">
      <span v-if="isLoading">Logging out...</span>
      <span v-else>Logout</span>
    </button>
    
    <p v-if="copied" class="copied-message">Address copied!</p>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const { logout, walletAddress, userEmail, isLoading, isConnected, initWeb3Auth } = useWeb3Auth()
const { signOut } = useFirebase()

const copied = ref(false)

onMounted(async () => {
  await initWeb3Auth()
  
  if (!isConnected.value && !walletAddress.value) {
    router.push('/')
  }
})

const formatAddress = (address: string | null) => {
  if (!address) return 'Loading...'
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

const copyAddress = async () => {
  if (!walletAddress.value) return
  
  try {
    await navigator.clipboard.writeText(walletAddress.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (err) {
    console.error('Failed to copy:', err)
  }
}

const handleLogout = async () => {
  try {
    await logout()
    await signOut()
    router.push('/')
  } catch (err) {
    console.error('Logout error:', err)
  }
}
</script>

<style scoped>
.card {
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  max-width: 450px;
  width: 100%;
  text-align: center;
}

.success-icon {
  color: #27ae60;
  margin-bottom: 16px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 14px;
  color: #666;
  margin-bottom: 32px;
}

.info-section {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
}

.info-item {
  margin-bottom: 20px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.info-value {
  font-size: 16px;
  color: #1a1a2e;
  word-break: break-all;
}

.info-value.address {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 14px;
  background: white;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.copy-button {
  background: none;
  border: none;
  color: #667eea;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.copy-button:hover {
  color: #764ba2;
}

.logout-button {
  width: 100%;
  padding: 14px 24px;
  background: #f8f9fa;
  color: #666;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.logout-button:hover:not(:disabled) {
  background: #e74c3c;
  color: white;
  border-color: #e74c3c;
}

.logout-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.copied-message {
  color: #27ae60;
  font-size: 14px;
  margin-top: 16px;
}
</style>
