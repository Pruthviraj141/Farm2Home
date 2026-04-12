import admin from 'firebase-admin'
import fs from 'fs'
import path from 'path'

const findServiceAccountJson = () => {
  // Start from current working directory and walk up to filesystem root
  let dir = process.cwd()
  const root = path.parse(dir).root
  while (true) {
    const candidate = path.join(dir, 'firebase.json')
    if (fs.existsSync(candidate)) return candidate
    if (dir === root) break
    dir = path.dirname(dir)
  }

  // Fallback: check repo relative to this file (two levels up)
  const alt = path.resolve(__dirname, '..', '..', 'firebase.json')
  if (fs.existsSync(alt)) return alt
  return null
}

// Try to initialize Firebase Admin SDK using service account JSON if present
if (!admin.apps.length) {
  try {
    const serviceAccountPath = findServiceAccountJson()
    let serviceAccount: any = undefined
    if (serviceAccountPath) {
      const content = fs.readFileSync(serviceAccountPath, 'utf-8')
      serviceAccount = JSON.parse(content)
    }

    if (serviceAccount) {
      // derive default bucket from project_id if not explicitly set
      const defaultBucket = process.env.FIREBASE_STORAGE_BUCKET || (serviceAccount.project_id ? `${serviceAccount.project_id}.appspot.com` : undefined)
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        storageBucket: defaultBucket,
      })
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET || undefined,
      })
    } else {
      console.warn('No firebase service account found (firebase.json or GOOGLE_APPLICATION_CREDENTIALS). Admin SDK will be initialized with default credentials if available.')
      try { admin.initializeApp() } catch (e) { /* ignore */ }
    }
  } catch (err) {
    console.error('Failed to initialize Firebase Admin SDK', err)
    try { admin.initializeApp() } catch (e) { /* ignore */ }
  }
}

export const db = admin.firestore()
export const auth = admin.auth()

let bucketInstance: any = null
try {
  // only attempt to get bucket if app was initialized with a storageBucket
  const appOptions: any = admin.app().options || {}
  const bucketName = appOptions.storageBucket || process.env.FIREBASE_STORAGE_BUCKET
  if (bucketName) {
    bucketInstance = admin.storage().bucket(bucketName)
  }
} catch (err) {
  // ignore: bucket may be unavailable in some environments
}

export const bucket = bucketInstance
export function getBucket() {
  if (!bucketInstance) throw new Error('Storage bucket not configured. Set FIREBASE_STORAGE_BUCKET env var or include project_id in firebase.json')
  return bucketInstance
}

export default admin
