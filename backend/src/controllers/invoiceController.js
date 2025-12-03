// invoiceController.js
import PDFDocument from "pdfkit";

/**
 * Helper: format number as Indian style without extra symbols
 * returns string like: 1,23,456 or 12,345
 */
function formatCurrency(amount) {
  if (amount == null || amount === "") return "";
  const n = Number(String(amount).replace(/[^\d.-]/g, ""));
  if (Number.isNaN(n)) return String(amount);
  // Basic formatting with toLocaleString (India)
  return n.toLocaleString("en-IN");
}

export const generateInvoice = (req, res) => {
  try {
    const data = req.body || {};

    // Ensure items array and limit to 8
    const incomingItems = Array.isArray(data.items) ? data.items : [];
    const maxItems = 8;
    const items = incomingItems.slice(0, maxItems);

    // If there are more than 8, we will show a note
    const hasMore = incomingItems.length > maxItems;

    // Create PDF doc
    const doc = new PDFDocument({
      size: "A4",
      margin: 50,
      bufferPages: false,
      autoFirstPage: true,
    });

    // Headers for response so browser downloads PDF
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice_${data.invoiceNo || "0000"}.pdf`
    );

    // Pipe doc to response
    doc.pipe(res);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const left = 50;
    const rightLimit = pageWidth - 50;

    // --- Top: Text-only logo centered ---
    doc.font("Helvetica-Bold").fontSize(34).fillColor("#222").text("EventPro", {
      align: "center",
    });
    doc.moveDown(0.2);
    doc.font("Helvetica").fontSize(12).fillColor("#666").text(
      "Premium Event Planning & Management",
      { align: "center" }
    );

    // thin divider
    doc.moveDown(0.8);
    doc.strokeColor("#e6dedd").lineWidth(1).moveTo(left, doc.y).lineTo(rightLimit, doc.y).stroke();

    // --- Invoice Title & meta (left) and Issued To / Event Details (right) ---
    doc.moveDown(1.0);
    const metaTop = doc.y + 4;

    // Left column (Invoice meta)
    const leftColX = left;
    const rightColX = pageWidth * 0.55; // right column start

    doc.font("Helvetica-Bold").fontSize(28).fillColor("#111").text("INVOICE", leftColX, metaTop);
    doc.moveDown(0.2);

    doc.font("Helvetica").fontSize(12).fillColor("#111");
    const invoiceNo = data.invoiceNo || "";
    const date = data.date || "";
    const dueDate = data.dueDate || "";

    doc.text(`Invoice No: ${invoiceNo}`, leftColX, doc.y + 6);
    doc.text(`Date: ${date}`, leftColX, doc.y + 6);
    doc.text(`Due Date: ${dueDate}`, leftColX, doc.y + 6);

    // Right column — Issued To and Event Details
    const rightStartY = metaTop;
    let curY = rightStartY;

    const issuedToTitle = "Issued To:";
    doc.font("Helvetica").fontSize(12).fillColor("#111").text(issuedToTitle, rightColX, curY, { continued: false });

    curY += 18;
    doc.font("Helvetica-Bold").fontSize(12).text(data.clientName || (data.clientName ? data.clientName : ""), rightColX, curY);
    curY += 16;
    // address lines - try to break by newline if provided, else use single address
    const address = data.clientAddress || "";
    const addressLines = String(address).split(/\r?\n/).filter(Boolean);
    if (addressLines.length === 0 && data.clientCity) {
      addressLines.push(data.clientCity);
    }
    doc.font("Helvetica").fontSize(11);
    addressLines.forEach((ln) => {
      doc.text(ln, rightColX, curY);
      curY += 14;
    });

    curY += 6;
    // Event Details
    doc.font("Helvetica-Bold").fontSize(12).text("Event Details:", rightColX, curY);
    curY += 16;
    doc.font("Helvetica").fontSize(11).text(`Event: ${data.items && data.items[0] ? data.items[0].description : (data.title || "")}`, rightColX, curY);
    curY += 14;
    if (data.clientCompany) {
      doc.text(`Venue: ${data.clientCompany}`, rightColX, curY);
      curY += 14;
    }

    // --- Table Header ---
    const tableTopY = Math.max(doc.y + 30, rightStartY + 120);
    const tableLeft = leftColX;
    const tableWidth = rightLimit - tableLeft;
    const colDescX = tableLeft + 10;
    const colPriceX = tableLeft + tableWidth * 0.58; // price
    const colQtyX = tableLeft + tableWidth * 0.78; // qty
    const colTotalX = tableLeft + tableWidth * 0.88; // total

    const headerHeight = 28;
    doc.moveTo(tableLeft, tableTopY).lineTo(rightLimit, tableTopY).strokeColor("#ffffff").stroke(); // visual anchor

    // Header box background
    doc.rect(tableLeft, tableTopY, tableWidth, headerHeight).fill("#e9dfd7");
    doc.fill("#222").font("Helvetica-Bold").fontSize(13);
    doc.text("DESCRIPTION", colDescX, tableTopY + 6);
    doc.text("UNIT PRICE", colPriceX, tableTopY + 6, { width: 80, align: "left" });
    doc.text("QTY", colQtyX, tableTopY + 6, { width: 40, align: "left" });
    doc.text("TOTAL", colTotalX, tableTopY + 6, { width: 60, align: "left" });

    // Reset fill for rows
    doc.fill("#111").font("Helvetica").fontSize(12);

    // Row layout
    let rowY = tableTopY + headerHeight + 12;
    const rowHeight = 28;

    // If there are fewer items than 8, we will still reserve space so overall layout remains same
    for (let i = 0; i < maxItems; i++) {
      const it = items[i];
      // draw row separator
      doc.moveTo(tableLeft + 8, rowY - 6).lineTo(rightLimit - 8, rowY - 6).lineWidth(0.5).strokeColor("#e6e6e6").stroke();

      if (it) {
        // description
        const desc = it.description || it.name || "";
        const price = formatCurrency(it.unitPrice ?? it.price ?? "");
        const qty = it.qty || 1;
        const total = formatCurrency(it.total ?? (it.unitPrice ? it.unitPrice * qty : ""));

        // Render each cell with explicit font reset
        doc.font("Helvetica").fontSize(12).fillColor("#111");
        doc.text(desc, colDescX, rowY, {
          width: colPriceX - colDescX - 10,
          align: "left",
          lineBreak: false
        });

        doc.font("Helvetica").fontSize(12).fillColor("#111");
        doc.text(price ? "₹" + price : "", colPriceX, rowY, {
          width: colQtyX - colPriceX - 10,
          align: "right",
          lineBreak: false
        });

        doc.font("Helvetica").fontSize(12).fillColor("#111");
        doc.text(String(qty), colQtyX, rowY, {
          width: colTotalX - colQtyX - 10,
          align: "center",
          lineBreak: false
        });

        doc.font("Helvetica").fontSize(12).fillColor("#111");
        doc.text(total ? "₹" + total : "", colTotalX, rowY, {
          width: rightLimit - colTotalX - 10,
          align: "right",
          lineBreak: false
        });

      } else {
        // empty row -> keep space
      }

      rowY += rowHeight;
    }

    // If had more items, show a short note
    if (hasMore) {
      doc.font("Helvetica-Oblique").fontSize(9).fillColor("#666").text(
        `+ ${incomingItems.length - maxItems} more items not shown`,
        colDescX,
        rowY - 6
      );
    }

    // --- Totals box on right side under table --- FIXED: Better alignment
    const totalsBoxWidth = 240;
    const totalsBoxX = rightLimit - totalsBoxWidth;
    const totalsBoxY = rowY + 10;

    const subtotalRaw = data.subtotal ?? 0;
    const taxRaw = data.tax ?? 0;
    const grandTotalRaw = data.total ?? subtotalRaw;

    const subtotalStr = formatCurrency(subtotalRaw);
    const taxStr = (Number(taxRaw) || 0) + "%";
    const grandTotalStr = formatCurrency(grandTotalRaw);

    // Box background
    doc.rect(totalsBoxX, totalsBoxY, totalsBoxWidth, 90).fill("#efe8e2");
    doc.fill("#111").font("Helvetica").fontSize(12);
    const labelX = totalsBoxX + 12;

    // FIXED: Separate text boxes for labels and values with proper widths
    doc.text("Subtotal:", labelX, totalsBoxY + 12, { width: 80, align: "left" });
    doc.text("₹" + (subtotalStr || "0"), labelX + 85, totalsBoxY + 12, { width: 135, align: "right" });

    doc.text("Tax:", labelX, totalsBoxY + 34, { width: 80, align: "left" });
    doc.text(taxStr, labelX + 85, totalsBoxY + 34, { width: 135, align: "right" });

    doc.font("Helvetica-Bold").fontSize(16);
    doc.text("TOTAL:", labelX, totalsBoxY + 58, { width: 80, align: "left" });
    doc.text("₹" + (grandTotalStr || "0"), labelX + 85, totalsBoxY + 58, { width: 135, align: "right" });

    // --- Signature line and name Viji on right area near bottom ---
    const signatureY = pageHeight - 160;
    const sigLineX = pageWidth * 0.6;
    const sigLineWidth = 220;
    doc.strokeColor("#bfbfbf").lineWidth(1).moveTo(sigLineX, signatureY).lineTo(sigLineX + sigLineWidth, signatureY).stroke();
    doc.font("Helvetica").fontSize(11).fillColor("#333").text("Signature", sigLineX, signatureY + 6);

    // Name below signature
    doc.font("Helvetica-Bold").fontSize(14).text((data.signName || "Viji"), sigLineX, signatureY + 26, {
      align: "left",
    });

    // THANK YOU bottom-right
    const thankY = pageHeight - 100;
    doc.font("Helvetica-Bold").fontSize(16).fillColor("#333").text("THANK YOU", rightLimit - 220, thankY, {
      width: 220,
      align: "center",
    });
    doc.font("Helvetica").fontSize(10).fillColor("#666").text("We appreciate your business and look forward to making your event unforgettable!", rightLimit - 260, thankY + 22, {
      width: 260,
      align: "center",
    });

    // End and finalize
    doc.end();
  } catch (err) {
    console.error("Invoice generation error:", err);
    res.status(500).json({ message: "Failed to generate invoice" });
  }
};