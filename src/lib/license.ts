const LICENSE_KEY = 'swiftapi_license'

/**
 * 檢查使用者是否持有有效的 Pro 授權。
 * 只要 localStorage 中存有 orderId 即視為已付費。
 */
export function checkLicense(): boolean {
  try {
    const value = localStorage.getItem(LICENSE_KEY)
    return Boolean(value && value.trim().length > 0)
  } catch {
    // localStorage 不可用（如私密瀏覽特定情境）
    return false
  }
}

/**
 * 付款成功後，將 PayPal orderId 存入 localStorage。
 */
export function saveLicense(orderId: string): void {
  try {
    localStorage.setItem(LICENSE_KEY, orderId)
  } catch {
    console.error('Failed to save license to localStorage')
  }
}

/**
 * 移除授權（開發/測試用途）。
 */
export function clearLicense(): void {
  try {
    localStorage.removeItem(LICENSE_KEY)
  } catch {
    // noop
  }
}
