import QRCode from 'qrcode';

export interface QrCardOptions {
  url: string;
  title: string;
  recipientName: string;
  senderName?: string;
}

/**
 * Generates a high-resolution PNG Data URL of a plain crisp QR code.
 */
export async function generateQrPng(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 1024,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#081914',
      light: '#fbf7ef',
    },
  });
}

/**
 * Generates a luxurious printable Christmas & Birthday QR Gift Card PNG on Canvas.
 */
export async function generateQrGiftCardPng(options: QrCardOptions): Promise<string> {
  const { url, title, recipientName, senderName } = options;
  const qrDataUrl = await QRCode.toDataURL(url, {
    width: 560,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#0a1f18',
      light: '#fbf7ef',
    },
  });

  const width = 900;
  const height = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D không khả dụng.');

  // Deep emerald pine gradient background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#071612');
  bg.addColorStop(0.5, '#0f2b22');
  bg.addColorStop(1, '#081813');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle warm radial glow behind QR
  const glow = ctx.createRadialGradient(width / 2, 620, 40, width / 2, 620, 440);
  glow.addColorStop(0, 'rgba(232, 200, 130, 0.25)');
  glow.addColorStop(1, 'rgba(232, 200, 130, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Soft snowflakes background
  for (let i = 0; i < 65; i++) {
    const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * width;
    const y = (Math.cos(i * 47.3) * 0.5 + 0.5) * height;
    const r = 1.2 + (i % 4) * 0.9;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(251, 247, 239, ${0.12 + (i % 5) * 0.06})`;
    ctx.fill();
  }

  // Outer champagne-gold double border
  ctx.strokeStyle = 'rgba(232, 200, 130, 0.65)';
  ctx.lineWidth = 3;
  roundRect(ctx, 44, 44, width - 88, height - 88, 32);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(232, 200, 130, 0.28)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 62, 62, width - 124, height - 124, 24);
  ctx.stroke();

  // Top star emblem
  drawStar(ctx, width / 2, 138, 5, 26, 11, '#f4dda0');

  // Top tagline
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8c882';
  ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('MERRY CHRISTMAS & HAPPY BIRTHDAY', width / 2, 210);

  // Recipient name
  ctx.fillStyle = '#fbf7ef';
  ctx.font = 'italic 600 58px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(recipientName || 'A Special Someone', width / 2, 290);

  // Thin decorative divider
  ctx.strokeStyle = 'rgba(232, 200, 130, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 120, 326);
  ctx.lineTo(width / 2 + 120, 326);
  ctx.stroke();

  // Wine-red accent frame behind QR
  ctx.fillStyle = '#6e1423';
  roundRect(ctx, 202, 378, 496, 496, 36);
  ctx.fill();
  ctx.strokeStyle = '#e8c882';
  ctx.lineWidth = 2.5;
  roundRect(ctx, 202, 378, 496, 496, 36);
  ctx.stroke();

  // Snow-white QR holder
  ctx.fillStyle = '#fbf7ef';
  roundRect(ctx, 224, 400, 452, 452, 26);
  ctx.fill();

  const qrImg = await loadImage(qrDataUrl);
  ctx.drawImage(qrImg, 244, 420, 412, 412);

  // Main prompt under QR
  ctx.fillStyle = '#f4dda0';
  ctx.font = '700 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText((title || 'SCAN ME FOR A LITTLE SURPRISE.').toUpperCase(), width / 2, 958);

  // Gentle subtitle
  ctx.fillStyle = 'rgba(251, 247, 239, 0.78)';
  ctx.font = '400 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Mở camera điện thoại để quét mã và bắt đầu món quà của riêng bạn', width / 2, 1010);

  // URL line (truncated nicely if very long)
  const displayUrl = url.length > 58 ? `${url.slice(0, 55)}...` : url;
  ctx.fillStyle = 'rgba(232, 200, 130, 0.75)';
  ctx.font = '500 19px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(displayUrl, width / 2, 1085);

  if (senderName) {
    ctx.fillStyle = 'rgba(251, 247, 239, 0.72)';
    ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`— ${senderName} —`, width / 2, 1165);
  }

  return canvas.toDataURL('image/png');
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number,
  color: string
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function triggerDownload(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
