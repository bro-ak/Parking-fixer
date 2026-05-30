// Payment Configuration

// Crypto Wallets - Developer receives tokens here
export const CRYPTO_ADDRESSES = {
  ETH: '0xB2800982262B935b8c8D18EaEA93800C267bFC2B',
  MATIC: '0xB2800982262B935b8c8D18EaEA93800C267bFC2B',
  SOL: 'C8h1dX3d55kCyL55JjgbkoSaGsqE7fhkT31PfQE6AiVY',
  BTC: 'bc1qsc7qw0049tkgnjem96dftqu4lgt43sg0aazxan'
}

export const PAYPAL_EMAIL = 'trendyy0001@gmail.com'

// Premium pricing
export const PREMIUM_PRICE_USD = 4.99
export const PREMIUM_DURATION_DAYS = 30

// Crypto QR data URIs generation
export const generateCryptoQR = (symbol) => {
  const address = CRYPTO_ADDRESSES[symbol]
  if (!address) return null
  
  // Return address for manual copy or QR generation
  return {
    symbol,
    address,
    amount: symbol === 'SOL' ? '0.1' : '0.001', // Suggested small amounts
    network: symbol === 'ETH' ? 'ethereum' : symbol === 'MATIC' ? 'polygon' : symbol.toLowerCase()
  }
}

// Copy address to clipboard
export const copyCryptoAddress = async (symbol) => {
  const address = CRYPTO_ADDRESSES[symbol]
  if (address) {
    await navigator.clipboard.writeText(address)
    return true
  }
  return false
}

// Validate Solana address
export const isValidSolanaAddress = (address) => {
  return address.length >= 32 && address.length <= 44
}

// Validate Ethereum/Polygon address
export const isValidEthAddress = (address) => {
  return /^0x[a-fA-F0-9]{40}$/.test(address)
}

// Payment state management
export const PAYMENT_STATES = {
  IDLE: 'idle',
  PROCESSING: 'processing',
  SUCCESS: 'success',
  FAILED: 'failed'
}

// Check if user has submitted payment proof (manual verification for crypto)
export const submitCryptoPayment = async (userId, symbol, txHash, amount) => {
  // Store payment intent for manual verification
  // In production, you'd use a service like Chainlink to verify on-chain
  const paymentData = {
    user_id: userId,
    currency: symbol,
    amount,
    tx_hash: txHash,
    status: 'pending',
    created_at: new Date().toISOString()
  }
  
  // This would typically go to a backend, but for now we store in localStorage
  // and show instructions for manual verification
  const pendingPayments = JSON.parse(localStorage.getItem('pendingPayments') || '[]')
  pendingPayments.push(paymentData)
  localStorage.setItem('pendingPayments', JSON.stringify(pendingPayments))
  
  return { success: true, message: 'Payment submitted for verification' }
}

// Format crypto amount for display
export const formatCryptoAmount = (amount, symbol) => {
  if (symbol === 'BTC') return `${amount} BTC`
  if (symbol === 'ETH' || symbol === 'MATIC') return `${amount} ${symbol}`
  if (symbol === 'SOL') return `${amount} SOL`
  return `${amount} ${symbol}`
}

// Network names for display
export const NETWORK_NAMES = {
  ETH: 'Ethereum',
  MATIC: 'Polygon',
  SOL: 'Solana',
  BTC: 'Bitcoin'
}

// Icon paths for crypto symbols
export const CRYPTO_ICONS = {
  ETH: '⟠',
  MATIC: '⬡',
  SOL: '◎',
  BTC: '₿'
}