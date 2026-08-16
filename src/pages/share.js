import { router } from '../router.js';
import { getWish } from '../firebase/wishes.js';
import { generateQRCode } from '../components/qr-code.js';
import { getShareUrl, copyToClipboard, formatDate } from '../utils/helpers.js';
import { EVENT_TYPES } from '../data/themes.js';
import { celebrationConfetti } from '../components/animations/confetti.js';

export async function renderShare(container, params) {
  const { id } = params;
  
  container.innerHTML = `
    <div class="loading-screen">
      <div class="loading-spinner"></div>
      <p class="loading-text">Getting your share link ready...</p>
    </div>
  `;
  
  const wish = await getWish(id).catch(() => null);
  const shareUrl = getShareUrl(id);
  const eventConfig = EVENT_TYPES[wish?.eventType] || EVENT_TYPES.custom;
  
  // Calculate expiry date
  let expiryText = 'in 7 days';
  if (wish?.expiresAt) {
    const expiryDate = wish.expiresAt.toDate ? wish.expiresAt.toDate() : new Date(wish.expiresAt);
    expiryText = `on ${formatDate(expiryDate)}`;
  }
  
  container.innerHTML = `
    <nav class="navbar">
      <a href="#/" class="navbar-brand"><span>KoolWish</span></a>
      <div class="navbar-actions"></div>
    </nav>
    
    <div class="share-page">
      <div class="share-container">
        <div style="font-size: 4rem; margin-bottom: var(--space-4); animation: popIn 600ms var(--ease-spring) both;">
          ${eventConfig.emoji}
        </div>
        
        <h1 class="share-title" style="animation: fadeInUp 600ms var(--ease-out) 100ms both;">Your Wish is Ready!</h1>
        <p class="share-subtitle" style="animation: fadeInUp 600ms var(--ease-out) 200ms both;">
          ${wish ? `A beautiful ${eventConfig.label.toLowerCase()} wish for <strong>${wish.recipientName}</strong>` : 'Share this link with your loved one'}
        </p>
        
        <!-- Share Link -->
        <div class="share-link-box" style="animation: fadeInUp 600ms var(--ease-out) 300ms both;">
          <input type="text" class="share-link-input" value="${shareUrl}" readonly id="share-link" />
          <button class="share-copy-btn" id="copy-btn">Copy Link</button>
        </div>
        
        <!-- Social Buttons -->
        <div class="share-buttons" style="animation: fadeInUp 600ms var(--ease-out) 400ms both;">
          <a href="https://wa.me/?text=${encodeURIComponent(`Check out this special wish I made for you! ${shareUrl}`)}" 
             target="_blank" class="share-btn whatsapp" title="Share on WhatsApp">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          </a>
          <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}" 
             target="_blank" class="share-btn facebook" title="Share on Facebook">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
          </a>
          <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(`I made a special wish for someone! Check it out: ${shareUrl}`)}" 
             target="_blank" class="share-btn twitter" title="Share on X">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
          </a>
          <a href="https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`Check out this special wish I made!`)}" 
             target="_blank" class="share-btn telegram" title="Share on Telegram">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
          </a>
        </div>
        
        <!-- QR Code -->
        <div class="share-qr" id="qr-container" style="animation: fadeInUp 600ms var(--ease-out) 500ms both;">
        </div>
        
        <!-- Expiry Notice -->
        <div class="share-expiry" style="animation: fadeInUp 600ms var(--ease-out) 600ms both;">
          <span>⏰</span>
          <span>This wish expires ${expiryText}</span>
        </div>
        
        <!-- Preview & Create buttons -->
        <div style="display: flex; flex-wrap: wrap; gap: var(--space-3); justify-content: center; animation: fadeInUp 600ms var(--ease-out) 700ms both;">
          <button class="btn btn-secondary" id="preview-btn">
            👁️ Preview Wish
          </button>
          <button class="btn btn-primary" id="create-another-btn">
            ✨ Create Another
          </button>
        </div>
      </div>
    </div>
  `;
  
  // Generate QR code
  const qrContainer = container.querySelector('#qr-container');
  const qrCanvas = generateQRCode(shareUrl, 180);
  qrContainer.appendChild(qrCanvas);
  const qrLabel = document.createElement('p');
  qrLabel.className = 'share-qr-label';
  qrLabel.textContent = 'Scan to view the wish';
  qrContainer.appendChild(qrLabel);
  
  // Copy button
  const copyBtn = container.querySelector('#copy-btn');
  copyBtn?.addEventListener('click', async () => {
    await copyToClipboard(shareUrl);
    copyBtn.textContent = '✅ Copied!';
    copyBtn.classList.add('copied');
    celebrationConfetti();
    setTimeout(() => {
      copyBtn.textContent = 'Copy Link';
      copyBtn.classList.remove('copied');
    }, 3000);
  });
  
  // Preview button
  container.querySelector('#preview-btn')?.addEventListener('click', () => {
    router.navigate(`/wish/${id}`);
  });
  
  // Create another
  container.querySelector('#create-another-btn')?.addEventListener('click', () => {
    router.navigate('/');
  });
  
  // Celebration confetti on load
  setTimeout(() => celebrationConfetti(), 500);
}
