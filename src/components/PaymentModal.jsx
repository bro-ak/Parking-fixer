import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { 
  CRYPTO_ADDRESSES, 
  PAYPAL_EMAIL, 
  PREMIUM_PRICE_USD,
  copyCryptoAddress,
  NETWORK_NAMES,
  CRYPTO_ICONS
} from '../utils/payments'
import './PaymentModal.css'

export default function PaymentModal({ onClose }) {
  const { user, refreshPremiumStatus } = useAuth()
  const [step, setStep] = useState('select') // select | crypto | paypal | success
  const [selectedCrypto, setSelectedCrypto] = useState(null)
  const [txHash, setTxHash] = useState('')
  const [copied, setCopied] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleCopyAddress = (symbol) => {
    copyCryptoAddress(symbol)
    setCopied(symbol)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleCryptoSubmit = async () => {
    if (!txHash.trim()) return
    setSubmitting(true)
    
    // In production, this would submit to backend for verification
    // For now, we just store locally and show instructions
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Store payment intent
    const pending = JSON.parse(localStorage.getItem('pendingPayments') || '[]')
    pending.push({
      user_id: user?.id,
      currency: selectedCrypto,
      amount: 'TBD',
      tx_hash: txHash,
      status: 'pending',
      created_at: new Date().toISOString()
    })
    localStorage.setItem('pendingPayments', JSON.stringify(pending))
    
    setStep('success')
    setSubmitting(false)
  }

  const handlePayPalSuccess = async () => {
    // For PayPal, in production you'd verify payment via IPN/webhook
    // For demo, we just mark as success
    setStep('success')
  }

  const handleSuccess = async () => {
    // Trigger premium status refresh
    await refreshPremiumStatus?.()
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="payment-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        
        {step === 'select' && (
          <>
            <div className="modal-header">
              <div className="crown-icon">👑</div>
              <h2>Upgrade to Premium</h2>
              <p className="modal-subtitle">Unlock all parking features</p>
              <div className="price-tag">${PREMIUM_PRICE_USD}/month</div>
            </div>

            <div className="payment-options">
              <h3>Choose Payment Method</h3>
              
              <button className="payment-option" onClick={() => setStep('paypal')}>
                <div className="option-icon paypal">P</div>
                <div className="option-info">
                  <span className="option-name">PayPal</span>
                  <span className="option-desc">Quick & secure</span>
                </div>
                <span className="option-arrow">→</span>
              </button>

              <button className="payment-option" onClick={() => setStep('crypto')}>
                <div className="option-icon crypto">₿</div>
                <div className="option-info">
                  <span className="option-name">Crypto</span>
                  <span className="option-desc">ETH, MATIC, SOL, BTC</span>
                </div>
                <span className="option-arrow">→</span>
              </button>
            </div>

            <div className="features-list">
              <h4>Premium Features:</h4>
              <ul>
                <li>✓ Unlimited spot reports</li>
                <li>✓ Historical heatmaps</li>
                <li>✓ Parking reminders</li>
                <li>✓ Export location history</li>
              </ul>
            </div>
          </>
        )}

        {step === 'paypal' && (
          <>
            <button className="back-btn" onClick={() => setStep('select')}>← Back</button>
            <div className="modal-header">
              <h2>Pay with PayPal</h2>
              <p className="modal-subtitle">Send payment to:</p>
              <div className="paypal-email">{PAYPAL_EMAIL}</div>
            </div>

            <div className="paypal-instructions">
              <h4>How to pay:</h4>
              <ol>
                <li>Open PayPal and send <strong>${PREMIUM_PRICE_USD}</strong> to the email above</li>
                <li>Include your email as the payment note</li>
                <li>Click "I've Paid" below after sending</li>
              </ol>
              <p className="note">⚠️ Your subscription will activate after manual verification (within 24h)</p>
            </div>

            <div id="paypal-button-container" className="paypal-container"></div>

            <button className="btn-primary" onClick={handlePayPalSuccess}>
              I've Paid via PayPal
            </button>
          </>
        )}

        {step === 'crypto' && (
          <>
            <button className="back-btn" onClick={() => setStep('select')}>← Back</button>
            <div className="modal-header">
              <h2>Pay with Crypto</h2>
              <p className="modal-subtitle">Send any of these tokens:</p>
            </div>

            <div className="crypto-options">
              {Object.entries(CRYPTO_ADDRESSES).map(([symbol, address]) => (
                <div key={symbol} className="crypto-option">
                  <div className="crypto-header">
                    <span className="crypto-icon">{CRYPTO_ICONS[symbol]}</span>
                    <span className="crypto-name">
                      {symbol} <span className="network">({NETWORK_NAMES[symbol]})</span>
                    </span>
                  </div>
                  <div className="crypto-address">
                    <code>{address}</code>
                    <button 
                      className="copy-btn"
                      onClick={() => handleCopyAddress(symbol)}
                    >
                      {copied === symbol ? '✓' : '📋'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="tx-submit">
              <h4>Submit Transaction Hash:</h4>
              <input
                type="text"
                placeholder="Paste your transaction hash here"
                value={txHash}
                onChange={e => setTxHash(e.target.value)}
              />
              <button 
                className="btn-primary"
                onClick={handleCryptoSubmit}
                disabled={!txHash.trim() || submitting}
              >
                {submitting ? 'Submitting...' : 'Submit & Verify'}
              </button>
              <p className="note">⚠️ Verification may take up to 24 hours</p>
            </div>
          </>
        )}

        {step === 'success' && (
          <div className="success-state">
            <div className="success-icon">✅</div>
            <h2>Payment Submitted!</h2>
            <p>Your payment is pending verification. You'll be upgraded to Premium within 24 hours once confirmed.</p>
            <button className="btn-primary" onClick={handleSuccess}>
              Got it!
            </button>
          </div>
        )}
      </div>
    </div>
  )
}