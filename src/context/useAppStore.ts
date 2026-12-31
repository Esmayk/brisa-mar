import { useContext } from 'react'
import { AppStoreContext, type StoreValue } from './storeContext'

export function useAppStore(): StoreValue {
  const context = useContext(AppStoreContext)
  if (!context) {
    throw new Error('useAppStore deve ser usado dentro de AppStoreProvider')
  }
  return context
}
