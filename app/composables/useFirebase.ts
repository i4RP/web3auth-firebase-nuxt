import { initializeApp, type FirebaseApp } from 'firebase/app'
import { 
  getAuth, 
  sendSignInLinkToEmail, 
  isSignInWithEmailLink, 
  signInWithEmailLink,
  type Auth,
  type User
} from 'firebase/auth'

let firebaseApp: FirebaseApp | null = null
let auth: Auth | null = null

export const useFirebase = () => {
  const config = useRuntimeConfig()
  
  const initFirebase = () => {
    if (!firebaseApp) {
      const firebaseConfig = {
        apiKey: config.public.firebaseApiKey,
        authDomain: config.public.firebaseAuthDomain,
        projectId: config.public.firebaseProjectId,
        storageBucket: config.public.firebaseStorageBucket,
        messagingSenderId: config.public.firebaseMessagingSenderId,
        appId: config.public.firebaseAppId,
      }
      firebaseApp = initializeApp(firebaseConfig)
      auth = getAuth(firebaseApp)
    }
    return { app: firebaseApp, auth: auth! }
  }

  const sendEmailLink = async (email: string): Promise<void> => {
    const { auth } = initFirebase()
    const actionCodeSettings = {
      url: `${window.location.origin}/verify?email=${encodeURIComponent(email)}`,
      handleCodeInApp: true,
    }
    await sendSignInLinkToEmail(auth, email, actionCodeSettings)
    window.localStorage.setItem('emailForSignIn', email)
  }

  const signInWithLink = async (email: string, link: string): Promise<User> => {
    const { auth } = initFirebase()
    if (!isSignInWithEmailLink(auth, link)) {
      throw new Error('Invalid sign-in link')
    }
    const result = await signInWithEmailLink(auth, email, link)
    window.localStorage.removeItem('emailForSignIn')
    return result.user
  }

  const getIdToken = async (user: User): Promise<string> => {
    return await user.getIdToken(true)
  }

  const getCurrentUser = (): User | null => {
    const { auth } = initFirebase()
    return auth.currentUser
  }

  const signOut = async (): Promise<void> => {
    const { auth } = initFirebase()
    await auth.signOut()
  }

  return {
    initFirebase,
    sendEmailLink,
    signInWithLink,
    getIdToken,
    getCurrentUser,
    signOut,
  }
}
