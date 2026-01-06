import type { IProvider } from '@web3auth/base'

let web3auth: any = null
let provider: IProvider | null = null

export const useWeb3Auth = () => {
  const config = useRuntimeConfig()
  const isInitialized = ref(false)
  const isConnected = ref(false)
  const walletAddress = ref<string | null>(null)
  const userEmail = ref<string | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const initWeb3Auth = async () => {
    if (web3auth && isInitialized.value) {
      return web3auth
    }

    try {
      isLoading.value = true
      error.value = null

      // Dynamic imports to avoid polyfill issues
      const [
        { Web3AuthNoModal },
        { AuthAdapter },
        { EthereumPrivateKeyProvider },
        { CHAIN_NAMESPACES, WEB3AUTH_NETWORK }
      ] = await Promise.all([
        import('@web3auth/no-modal'),
        import('@web3auth/auth-adapter'),
        import('@web3auth/ethereum-provider'),
        import('@web3auth/base')
      ])

      const chainConfig = {
        chainNamespace: CHAIN_NAMESPACES.EIP155,
        chainId: '0xaa36a7',
        rpcTarget: 'https://rpc.ankr.com/eth_sepolia',
        displayName: 'Ethereum Sepolia Testnet',
        blockExplorerUrl: 'https://sepolia.etherscan.io',
        ticker: 'ETH',
        tickerName: 'Ethereum',
        logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
      }

      const privateKeyProvider = new EthereumPrivateKeyProvider({
        config: { chainConfig }
      })

      web3auth = new Web3AuthNoModal({
        clientId: config.public.web3authClientId,
        web3AuthNetwork: WEB3AUTH_NETWORK.SAPPHIRE_DEVNET,
        privateKeyProvider,
      })

      const authAdapter = new AuthAdapter({
        adapterSettings: {
          loginConfig: {
            jwt: {
              verifier: config.public.web3authVerifier,
              typeOfLogin: 'jwt',
              clientId: config.public.web3authClientId,
            },
          },
        },
        privateKeyProvider,
      })

      web3auth.configureAdapter(authAdapter)
      await web3auth.init()
      isInitialized.value = true

      if (web3auth.connected) {
        provider = web3auth.provider
        isConnected.value = true
        await updateWalletInfo()
      }

      return web3auth
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to initialize Web3Auth'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const connectWithJWT = async (idToken: string, email: string) => {
    try {
      isLoading.value = true
      error.value = null

      if (!web3auth) {
        await initWeb3Auth()
      }

      if (!web3auth) {
        throw new Error('Web3Auth not initialized')
      }

      provider = await web3auth.connectTo('auth', {
        loginProvider: 'jwt',
        extraLoginOptions: {
          id_token: idToken,
          verifierIdField: 'sub',
        },
      })

      isConnected.value = true
      userEmail.value = email
      await updateWalletInfo()

      return provider
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to connect with JWT'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const updateWalletInfo = async () => {
    if (!provider) return

    try {
      const accounts = await provider.request<string[]>({ method: 'eth_accounts' })
      if (accounts && accounts.length > 0) {
        walletAddress.value = accounts[0]
      }
    } catch (err) {
      console.error('Failed to get wallet address:', err)
    }
  }

  const getUserInfo = async () => {
    if (!web3auth) return null
    try {
      return await web3auth.getUserInfo()
    } catch (err) {
      console.error('Failed to get user info:', err)
      return null
    }
  }

  const logout = async () => {
    try {
      isLoading.value = true
      if (web3auth) {
        await web3auth.logout()
      }
      provider = null
      isConnected.value = false
      walletAddress.value = null
      userEmail.value = null
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to logout'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  return {
    initWeb3Auth,
    connectWithJWT,
    getUserInfo,
    logout,
    isInitialized,
    isConnected,
    walletAddress,
    userEmail,
    isLoading,
    error,
  }
}
