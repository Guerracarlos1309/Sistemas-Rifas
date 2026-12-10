function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Determina si un boleto debe aparecer tachado con una X en el cuadro.
 */
export function isTicketCrossedOut(ticket, filterMode = 'bought') {
  if (!ticket) return false;
  if (ticket.status === 'paid' || ticket.status === 'blocked') return true;
  if (filterMode === 'bought' && ticket.status === 'reserved') return true;
  return false;
}

/**
 * Ordena todos los boletos numéricamente para mostrarlos en el cuadro.
 */
export function getSortedBoardTickets(tickets = []) {
  return [...tickets].sort((a, b) => Number(a.number) - Number(b.number));
}

/**
 * Genera un canvas con ÚNICAMENTE el cuadro de números, tachando con una X los vendidos/ocupados.
 */
export function renderBoughtTicketsCanvas({
  raffle,
  tickets = [],
  filterMode = 'bought',
}) {
  const sortedTickets = getSortedBoardTickets(tickets);
  const crossedCount = sortedTickets.filter((t) => isTicketCrossedOut(t, filterMode)).length;
  const availableCount = sortedTickets.length - crossedCount;
  const ticketPrice = parseFloat(raffle?.ticket_price || 0);

  const width = 1200;
  const padX = 40;
  const innerWidth = width - padX * 2;

  const isLargeBoard = sortedTickets.length > 120;
  const cols = isLargeBoard ? 20 : 10;
  const gap = isLargeBoard ? 6 : 10;
  const cellSize = (innerWidth - gap * (cols - 1)) / cols;
  const cellHeight = isLargeBoard ? Math.max(36, Math.round(cellSize * 0.86)) : Math.round(cellSize * 0.84);
  const rows = Math.max(1, Math.ceil(sortedTickets.length / cols));

  const headerY = 28;
  const headerH = 92;
  const boardTitleY = headerY + headerH + 28;
  const gridStartY = boardTitleY + 16;
  const gridTotalH =
    sortedTickets.length === 0
      ? 100
      : rows * cellHeight + gap * Math.max(0, rows - 1);

  const footerY = gridStartY + gridTotalH + 22;
  const footerH = 44;
  const totalHeight = footerY + footerH + 24;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');

  // Fondo limpio oscuro
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, width, totalHeight);

  // Barra superior acento
  const topBarGrad = ctx.createLinearGradient(0, 0, width, 0);
  topBarGrad.addColorStop(0, '#10b981');
  topBarGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = topBarGrad;
  ctx.fillRect(0, 0, width, 6);

  // Encabezado compacto
  drawRoundedRect(ctx, padX, headerY, innerWidth, headerH, 14);
  ctx.fillStyle = '#111827';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px "Outfit", "Segoe UI", sans-serif';
  ctx.fillText(raffle?.title || 'Tabla de Rifa', padX + 20, headerY + 40, innerWidth - 360);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 15px "Inter", "Segoe UI", sans-serif';
  ctx.fillText(
    `Premio: ${raffle?.prize || '—'}   •   Valor: $${ticketPrice.toFixed(2)}`,
    padX + 20,
    headerY + 70,
    innerWidth - 360
  );

  // Leyenda derecha en encabezado
  const legendX = padX + innerWidth - 20;
  ctx.textAlign = 'right';
  ctx.font = '700 14px "Inter", "Segoe UI", sans-serif';
  ctx.fillStyle = '#34d399';
  ctx.fillText(`Disponibles: ${availableCount}`, legendX, headerY + 38);
  ctx.fillStyle = '#f87171';
  ctx.fillText(`✕ Tachados / Vendidos: ${crossedCount}`, legendX, headerY + 66);
  ctx.textAlign = 'left';

  // Título sutil sobre el cuadro
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 15px "Inter", "Segoe UI", sans-serif';
  ctx.fillText('TABLA DE NÚMEROS', padX, boardTitleY);

  // Cuadro único de números
  if (sortedTickets.length === 0) {
    drawRoundedRect(ctx, padX, gridStartY, innerWidth, 100, 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 16px "Inter", "Segoe UI", sans-serif';
    ctx.fillText('No hay números registrados en esta rifa.', width / 2, gridStartY + 56);
    ctx.textAlign = 'left';
  } else {
    sortedTickets.forEach((ticket, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = padX + col * (cellSize + gap);
      const y = gridStartY + row * (cellHeight + gap);
      const isCrossed = isTicketCrossedOut(ticket, filterMode);

      drawRoundedRect(ctx, x, y, cellSize, cellHeight, isLargeBoard ? 7 : 11);

      if (isCrossed) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.10)';
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
        ctx.stroke();

        // Número tenue debajo de la X
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.font = isLargeBoard ? '700 15px monospace' : '800 28px monospace';
        ctx.fillText(ticket.number, x + cellSize / 2, y + cellHeight / 2 + 1);

        // X roja marcada encima tachando el número
        const inset = isLargeBoard ? 8 : 16;
        ctx.beginPath();
        ctx.moveTo(x + inset, y + inset);
        ctx.lineTo(x + cellSize - inset, y + cellHeight - inset);
        ctx.moveTo(x + cellSize - inset, y + inset);
        ctx.lineTo(x + inset, y + cellHeight - inset);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = isLargeBoard ? 3 : 5;
        ctx.lineCap = 'round';
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
        ctx.stroke();

        // Número disponible bien legible
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ecfdf5';
        ctx.font = isLargeBoard ? '800 16px monospace' : '800 30px monospace';
        ctx.fillText(ticket.number, x + cellSize / 2, y + cellHeight / 2 + 1);
      }

      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
    });
  }

  // Pie de página compacto
  drawRoundedRect(ctx, padX, footerY, innerWidth, footerH, 10);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 13px "Inter", "Segoe UI", sans-serif';
  ctx.fillText(
    `Total de números: ${sortedTickets.length}   •   Disponibles: ${availableCount}   •   Tachados (X): ${crossedCount}`,
    padX + 16,
    footerY + 27
  );

  const generatedAt = new Date().toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  ctx.textAlign = 'right';
  ctx.fillText(`Actualizado: ${generatedAt}`, padX + innerWidth - 16, footerY + 27);
  ctx.textAlign = 'left';

  return canvas;
}

/**
 * Convierte el canvas en un PDF de exactamente 1 sola página (sin cortes ni páginas extra).
 */
export function canvasToSinglePagePdfBlob(canvas) {
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.93);
  const base64 = jpegDataUrl.split(',')[1];
  const binaryStr = atob(base64);
  const jpegBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    jpegBytes[i] = binaryStr.charCodeAt(i);
  }

  // Escala proporcional a ancho A4 (595.28 pt) manteniendo todo en una sola página
  const pageWidthPt = 595.28;
  const pageHeightPt = Number(((canvas.height / canvas.width) * pageWidthPt).toFixed(2));

  const encoder = new TextEncoder();
  const chunks = [];
  let byteOffset = 0;

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteOffset += bytes.length;
  };
  const pushStr = (str) => pushBytes(encoder.encode(str));

  const contentStream = `q ${pageWidthPt} 0 0 ${pageHeightPt} 0 0 cm /Im0 Do Q`;

  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const offsets = [0];

  offsets.push(byteOffset);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets.push(byteOffset);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  offsets.push(byteOffset);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt} ${pageHeightPt}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets.push(byteOffset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  offsets.push(byteOffset);
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`
  );

  const xrefStart = byteOffset;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  return new Blob(chunks, { type: 'application/pdf' });
}

export function buildSafeFileName(title, suffix, ext) {
  const slug = String(title || 'rifa')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'rifa';
  return `${slug}-${suffix}.${ext}`;
}
