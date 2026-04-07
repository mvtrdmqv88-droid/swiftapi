import { useEffect, useRef } from 'react'
import { saveLicense } from '../lib/license'

// 讓 TypeScript 認識 window.paypal（由 PayPal SDK script tag 注入）
declare global {
  interface Window {
    paypal: any
  }
}

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function UpgradeModal({ isOpen, onClose, onSuccess }: Props) {
  const buttonRendered = useRef(false)

  useEffect(() => {
    if (!isOpen) {
      // Modal 關閉時重置，讓下次開啟可以重新 render
      buttonRendered.current = false
      return
    }

    if (!window.paypal) {
      console.warn('PayPal SDK not loaded yet')
      return
    }

    if (buttonRendered.current) return
    buttonRendered.current = true

    window.paypal
      .Buttons({
        createOrder: (_data: any, actions: any) =>
          actions.order.create({
            purchase_units: [
              {
                amount: { value: '9.99' },
                custom_id: 'swiftapi-pro',
                description: 'SwiftAPI Pro',
              },
            ],
          }),
        onApprove: (_data: any, actions: any) =>
          actions.order.capture().then((details: any) => {
            saveLicense(details.id)
            onSuccess()
          }),
        onError: (err: any) => {
          console.error('PayPal error', err)
          alert('Payment failed. Please try again.')
        },
      })
      .render('#paypal-button-container')
  }, [isOpen, onSuccess])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-[420px] max-w-[95vw] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            Upgrade to SwiftAPI Pro
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Feature comparison */}
        <div className="mb-5 space-y-2">
          <FeatureRow icon="🌐" label="Environment Variables" pro />
          <FeatureRow icon="📤" label="Export Collections (Postman format)" pro />
          <FeatureRow icon="📥" label="Import Collections" pro />
          <FeatureRow icon="⚡" label="Unlimited API requests" free />
          <FeatureRow icon="🕐" label="Request History" free />
          <FeatureRow icon="📦" label="Create Collections" free />
        </div>

        {/* Pricing */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-5 text-sm text-center">
          <span className="font-semibold text-blue-700 dark:text-blue-300">$9.99 / month</span>
          <span className="text-gray-400 mx-2">or</span>
          <span className="font-semibold text-blue-700 dark:text-blue-300">$29 one-time</span>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Lifetime access — no subscription required with one-time plan
          </p>
        </div>

        {/* PayPal button container */}
        <div id="paypal-button-container" />

        <p className="text-xs text-center text-gray-400 dark:text-gray-500 mt-3">
          Secure payment via PayPal. License stored locally on this device.
        </p>
      </div>
    </div>
  )
}

interface FeatureRowProps {
  icon: string
  label: string
  pro?: boolean
  free?: boolean
}

function FeatureRow({ icon, label, pro }: FeatureRowProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-5 text-center">{icon}</span>
      <span className="flex-1 text-gray-700 dark:text-gray-300">{label}</span>
      {pro ? (
        <span className="text-xs font-medium px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full">
          Pro
        </span>
      ) : (
        <span className="text-xs font-medium px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-full">
          Free
        </span>
      )}
    </div>
  )
}
