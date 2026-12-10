import { getTicketBuyers } from './ticketBuyers.js';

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

function wrapTextLines(ctx, text, maxWidth) {
  const str = String(text || '').trim();
  if (!str) return [];
  const words = str.split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (ctx.measureText(word).width > maxWidth) {
        let slice = '';
        for (const ch of word) {
          if (ctx.measureText(slice + ch).width <= maxWidth) {
            slice += ch;
          } else {
            if (slice) lines.push(slice);
            slice = ch;
          }
        }
        current = slice;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Filtra los boletos comprados según el criterio elegido y los ordena numéricamente.
 */
export function getExportableBoughtTickets(tickets = [], filterMode = 'bought') {
  return [...tickets]
    .filter((t) => {
      if (filterMode === 'paid') return t.status === 'paid';
      return t.status === 'paid' || t.status === 'reserved';
    })
    .sort((a, b) => Number(a.number) - Number(b.number));
}

/**
 * Filtra los boletos disponibles y los ordena numéricamente.
 */
export function getAvailableTickets(tickets = []) {
  return [...tickets]
    .filter((t) => t.status === 'available')
    .sort((a, b) => Number(a.number) - Number(b.number));
}

/**
 * Genera un canvas de alta resolución con TODOS los números vendidos y disponibles en una sola vista.
 */
export function renderBoughtTicketsCanvas({
  raffle,
  tickets = [],
  filterMode = 'bought',
  includeBuyers = true,
}) {
  const boughtTickets = getExportableBoughtTickets(tickets, filterMode);
  const availableTickets = getAvailableTickets(tickets);
  const totalNumbers = tickets.length || raffle?.total_numbers || 100;
  const paidCount = tickets.filter((t) => t.status === 'paid').length;
  const reservedCount = tickets.filter((t) => t.status === 'reserved').length;
  const availableCount = availableTickets.length;
  const ticketPrice = parseFloat(raffle?.ticket_price || 0);
  const collectedAmount = (paidCount * ticketPrice).toFixed(2);

  const width = 1400;
  const padX = 48;
  const innerWidth = width - padX * 2;

  // Canvas temporal para medir textos con exactitud
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');

  // Columnas adaptativas para que todo quepa limpio en una sola vista
  let cols = 3;
  if (!includeBuyers) {
    cols = boughtTickets.length <= 36 ? 6 : 8;
  } else if (boughtTickets.length <= 10) {
    cols = 2;
  } else if (boughtTickets.length <= 60) {
    cols = 3;
  } else {
    cols = 4;
  }

  const gap = 16;
  const cardWidth = (innerWidth - gap * (cols - 1)) / cols;
  const cardPadX = 16;
  const cardTextWidth = cardWidth - cardPadX * 2;

  // Pre-calcular líneas y alto de cada tarjeta
  const preparedItems = boughtTickets.map((ticket) => {
    const buyers = getTicketBuyers(ticket);
    const isSociety = buyers.length > 1;
    const isPaid = ticket.status === 'paid';

    if (!includeBuyers) {
      return {
        ticket,
        buyers,
        isSociety,
        isPaid,
        buyerLines: [],
        height: 82,
      };
    }

    mCtx.font = '600 16px "Inter", "Segoe UI", sans-serif';
    const buyerLines = [];

    if (buyers.length === 0) {
      buyerLines.push({ text: 'Sin comprador asignado', muted: true });
    } else {
      buyers.forEach((b) => {
        const prefix = isSociety ? '• ' : '';
        const wrapped = wrapTextLines(mCtx, `${prefix}${b.name}`, cardTextWidth);
        wrapped.forEach((line) => buyerLines.push({ text: line, muted: false }));
      });
    }

    // Alto base (badge + número) + líneas de compradores + badge sociedad si aplica
    const topSectionH = 54;
    const societyBadgeH = isSociety ? 26 : 0;
    const linesH = buyerLines.length * 22;
    const bottomPad = 14;
    const height = Math.max(108, topSectionH + societyBadgeH + linesH + bottomPad);

    return {
      ticket,
      buyers,
      isSociety,
      isPaid,
      buyerLines,
      height,
    };
  });

  // Agrupar en filas con altura uniforme por fila
  const rows = [];
  for (let i = 0; i < preparedItems.length; i += cols) {
    const slice = preparedItems.slice(i, i + cols);
    const maxH = Math.max(...slice.map((item) => item.height));
    rows.push({ items: slice, height: maxH });
  }

  const headerY = 36;
  const headerH = 158;
  const statsY = headerY + headerH + 20;
  const statsH = 88;
  const sectionTitleY = statsY + statsH + 34;
  const gridStartY = sectionTitleY + 28;

  const gridTotalH =
    rows.length === 0
      ? 110
      : rows.reduce((sum, r) => sum + r.height, 0) + gap * Math.max(0, rows.length - 1);

  // Dimensiones de sección Números Disponibles
  const availCols = 10;
  const availGap = 10;
  const availPillW = (innerWidth - availGap * (availCols - 1)) / availCols;
  const availPillH = 44;
  const availRows = Math.ceil(availableTickets.length / availCols);
  const availSectionTitleY = gridStartY + gridTotalH + 38;
  const availGridStartY = availSectionTitleY + 26;
  const availGridTotalH =
    availableTickets.length === 0
      ? 86
      : availRows * availPillH + availGap * Math.max(0, availRows - 1);

  const footerH = 64;
  const footerY = availGridStartY + availGridTotalH + 30;
  const totalHeight = footerY + footerH + 28;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');

  // Fondo principal oscuro elegante
  const bgGrad = ctx.createLinearGradient(0, 0, width, totalHeight);
  bgGrad.addColorStop(0, '#0a0f1d');
  bgGrad.addColorStop(0.5, '#0f172a');
  bgGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, totalHeight);

  // Barra superior decorativa
  const topBarGrad = ctx.createLinearGradient(0, 0, width, 0);
  topBarGrad.addColorStop(0, '#10b981');
  topBarGrad.addColorStop(0.5, '#f59e0b');
  topBarGrad.addColorStop(1, '#a855f7');
  ctx.fillStyle = topBarGrad;
  ctx.fillRect(0, 0, width, 8);

  // Tarjeta de encabezado
  drawRoundedRect(ctx, padX, headerY, innerWidth, headerH, 18);
  ctx.fillStyle = 'rgba(22, 30, 49, 0.95)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.stroke();

  // Etiqueta superior
  drawRoundedRect(ctx, padX + 24, headerY + 22, 390, 28, 999);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
  ctx.fill();
  ctx.fillStyle = '#34d399';
  ctx.font = '700 13px "Inter", "Segoe UI", sans-serif';
  ctx.fillText('REPORTE OFICIAL • VENDIDOS Y DISPONIBLES', padX + 42, headerY + 41);

  // Fecha generación (derecha)
  const generatedAt = new Date().toLocaleString('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 14px "Inter", "Segoe UI", sans-serif';
  ctx.fillText(`Generado: ${generatedAt}`, padX + innerWidth - 24, headerY + 40);

  // Título de la rifa
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px "Outfit", "Segoe UI", sans-serif';
  const titleText = raffle?.title || 'Rifa';
  ctx.fillText(titleText, padX + 24, headerY + 90, innerWidth - 48);

  // Subtítulo con premio, valor y fecha sorteo
  const drawDateText = raffle?.draw_date
    ? new Date(raffle.draw_date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Por definir';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 17px "Inter", "Segoe UI", sans-serif';
  ctx.fillText(
    `Premio: ${raffle?.prize || '—'}   •   Valor boleto: $${ticketPrice.toFixed(2)}   •   Sorteo: ${drawDateText}`,
    padX + 24,
    headerY + 126,
    innerWidth - 48
  );

  // Tarjetas de resumen (4 columnas)
  const statGap = 16;
  const statW = (innerWidth - statGap * 3) / 4;
  const stats = [
    {
      label: filterMode === 'paid' ? 'PAGADOS MOSTRADOS' : 'COMPRADOS MOSTRADOS',
      value: `${boughtTickets.length} / ${totalNumbers}`,
      color: '#c084fc',
      border: 'rgba(168, 85, 247, 0.4)',
      bg: 'rgba(168, 85, 247, 0.12)',
    },
    {
      label: 'BOLETOS PAGADOS',
      value: String(paidCount),
      color: '#34d399',
      border: 'rgba(16, 185, 129, 0.4)',
      bg: 'rgba(16, 185, 129, 0.12)',
    },
    {
      label: 'APARTADOS / RESERVADOS',
      value: String(reservedCount),
      color: '#fb923c',
      border: 'rgba(249, 115, 22, 0.4)',
      bg: 'rgba(249, 115, 22, 0.12)',
    },
    {
      label: 'NÚMEROS DISPONIBLES',
      value: String(availableCount),
      color: '#38bdf8',
      border: 'rgba(56, 189, 248, 0.4)',
      bg: 'rgba(56, 189, 248, 0.12)',
    },
  ];

  stats.forEach((st, idx) => {
    const sx = padX + idx * (statW + statGap);
    drawRoundedRect(ctx, sx, statsY, statW, statsH, 14);
    ctx.fillStyle = st.bg;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = st.border;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 12px "Inter", "Segoe UI", sans-serif';
    ctx.fillText(st.label, sx + 18, statsY + 30);

    ctx.fillStyle = st.color;
    ctx.font = '800 28px "Outfit", "Segoe UI", sans-serif';
    ctx.fillText(st.value, sx + 18, statsY + 66);
  });

  // Título de sección de números vendidos
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px "Outfit", "Segoe UI", sans-serif';
  const sectionLabel =
    filterMode === 'paid'
      ? `Números Vendidos / Pagados (${boughtTickets.length})`
      : `Números Vendidos y Apartados (${boughtTickets.length})`;
  ctx.fillText(sectionLabel, padX, sectionTitleY);

  // Leyenda rápida a la derecha
  ctx.textAlign = 'right';
  ctx.font = '600 14px "Inter", "Segoe UI", sans-serif';
  ctx.fillStyle = '#c084fc';
  ctx.fillText('● Pagado', padX + innerWidth - 230, sectionTitleY);
  ctx.fillStyle = '#fb923c';
  ctx.fillText('● Apartado', padX + innerWidth - 118, sectionTitleY);
  ctx.fillStyle = '#34d399';
  ctx.fillText('● Disponible', padX + innerWidth, sectionTitleY);
  ctx.textAlign = 'left';

  // Grid de boletos vendidos
  if (rows.length === 0) {
    drawRoundedRect(ctx, padX, gridStartY, innerWidth, 110, 16);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 18px "Inter", "Segoe UI", sans-serif';
    ctx.fillText('Aún no hay números vendidos registrados con el filtro actual.', width / 2, gridStartY + 62);
    ctx.textAlign = 'left';
  } else {
    let cursorY = gridStartY;

    rows.forEach((row) => {
      row.items.forEach((item, colIdx) => {
        const cx = padX + colIdx * (cardWidth + gap);
        const cy = cursorY;
        const ch = row.height;

        // Tarjeta del número
        drawRoundedRect(ctx, cx, cy, cardWidth, ch, 14);
        ctx.fillStyle = item.isPaid ? 'rgba(139, 92, 246, 0.14)' : 'rgba(249, 115, 22, 0.13)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = item.isPaid ? 'rgba(168, 85, 247, 0.48)' : 'rgba(249, 115, 22, 0.48)';
        ctx.stroke();

        // Número en grande
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 24px monospace';
        ctx.fillText(`#${item.ticket.number}`, cx + cardPadX, cy + 34);

        // Badge de estado
        const statusText = item.isPaid ? 'PAGADO' : 'APARTADO';
        const pillW = item.isPaid ? 76 : 92;
        const pillX = cx + cardWidth - cardPadX - pillW;
        drawRoundedRect(ctx, pillX, cy + 14, pillW, 24, 6);
        ctx.fillStyle = item.isPaid ? 'rgba(168, 85, 247, 0.28)' : 'rgba(249, 115, 22, 0.28)';
        ctx.fill();

        ctx.fillStyle = item.isPaid ? '#e9d5ff' : '#fed7aa';
        ctx.font = '700 11px "Inter", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(statusText, pillX + pillW / 2, cy + 30);
        ctx.textAlign = 'left';

        if (includeBuyers) {
          // Línea separadora sutil
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.fillRect(cx + cardPadX, cy + 46, cardTextWidth, 1);

          let textY = cy + 68;

          if (item.isSociety) {
            drawRoundedRect(ctx, cx + cardPadX, cy + 52, 134, 20, 999);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
            ctx.fill();
            ctx.fillStyle = '#38bdf8';
            ctx.font = '700 11px "Inter", "Segoe UI", sans-serif';
            ctx.fillText(`EN SOCIEDAD (${item.buyers.length})`, cx + cardPadX + 10, cy + 66);
            textY = cy + 92;
          }

          ctx.font = '600 16px "Inter", "Segoe UI", sans-serif';
          item.buyerLines.forEach((lineObj) => {
            ctx.fillStyle = lineObj.muted ? '#64748b' : '#f8fafc';
            ctx.fillText(lineObj.text, cx + cardPadX, textY);
            textY += 22;
          });
        } else {
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '600 12px "Inter", "Segoe UI", sans-serif';
          ctx.fillText(
            item.isSociety ? `Sociedad (${item.buyers.length})` : 'Asignado',
            cx + cardPadX,
            cy + 66
          );
        }
      });

      cursorY += row.height + gap;
    });
  }

  // Sección de Números Disponibles
  ctx.fillStyle = '#34d399';
  ctx.font = '700 20px "Outfit", "Segoe UI", sans-serif';
  ctx.fillText(`Números Disponibles para la Venta (${availableTickets.length})`, padX, availSectionTitleY);

  if (availableTickets.length === 0) {
    drawRoundedRect(ctx, padX, availGridStartY, innerWidth, 86, 14);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '600 17px "Inter", "Segoe UI", sans-serif';
    ctx.fillText('¡Todos los números de esta rifa ya están vendidos o reservados!', width / 2, availGridStartY + 50);
    ctx.textAlign = 'left';
  } else {
    availableTickets.forEach((ticket, idx) => {
      const col = idx % availCols;
      const row = Math.floor(idx / availCols);
      const px = padX + col * (availPillW + availGap);
      const py = availGridStartY + row * (availPillH + availGap);

      drawRoundedRect(ctx, px, py, availPillW, availPillH, 10);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.13)';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.48)';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#6ee7b7';
      ctx.font = '800 19px monospace';
      ctx.fillText(`#${ticket.number}`, px + availPillW / 2, py + 29);
      ctx.textAlign = 'left';
    });
  }

  // Pie de página consolidado
  drawRoundedRect(ctx, padX, footerY, innerWidth, footerH, 12);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 14px "Inter", "Segoe UI", sans-serif';
  ctx.fillText(
    'RifaMaster • Reporte consolidado de números vendidos y disponibles en una sola vista',
    padX + 20,
    footerY + 37
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#34d399';
  ctx.font = '700 16px "Inter", "Segoe UI", sans-serif';
  ctx.fillText(
    `Total recaudado (pagados): $${collectedAmount}`,
    padX + innerWidth - 20,
    footerY + 37
  );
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
