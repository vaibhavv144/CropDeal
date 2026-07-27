package com.cropdeal.service;

import com.cropdeal.dto.InvoiceResponse;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Single shared invoice PDF generator used by the farmer, dealer, and admin
 * endpoints (replaces three duplicated drawing blocks in the old .NET app).
 */
@Service
public class InvoicePdfService {

    private static final BigDecimal TAX_RATE = new BigDecimal("0.10");
    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd MMM yyyy").withZone(ZoneId.systemDefault());

    public byte[] generate(String headerLabel, String email, List<InvoiceResponse> invoices) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 48, 48);
            PdfWriter.getInstance(document, out);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, new Color(5, 150, 105));
            Paragraph title = new Paragraph("CropDeal Invoice Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            Font metaFont = FontFactory.getFont(FontFactory.HELVETICA, 11);
            Paragraph meta = new Paragraph(headerLabel + ": " + email, metaFont);
            meta.setSpacingBefore(12);
            meta.setSpacingAfter(16);
            document.add(meta);

            PdfPTable table = new PdfPTable(new float[]{3f, 2f, 2f, 2f, 2.5f});
            table.setWidthPercentage(100);

            Font headFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.WHITE);
            for (String h : List.of("CROP NAME", "UNIT PRICE", "QTY (KG)", "TOTAL", "DATE")) {
                PdfPCell cell = new PdfPCell(new Phrase(h, headFont));
                cell.setBackgroundColor(new Color(5, 150, 105));
                cell.setPadding(6);
                table.addCell(cell);
            }

            Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 10);
            BigDecimal subtotal = BigDecimal.ZERO;
            for (InvoiceResponse inv : invoices) {
                table.addCell(new Phrase(inv.cropName(), cellFont));
                table.addCell(new Phrase("Rs. " + inv.unitPrice(), cellFont));
                table.addCell(new Phrase(inv.quantity().toPlainString(), cellFont));
                table.addCell(new Phrase("Rs. " + inv.totalAmount(), cellFont));
                table.addCell(new Phrase(DATE_FMT.format(inv.invoiceDate()), cellFont));
                subtotal = subtotal.add(inv.totalAmount());
            }
            document.add(table);

            BigDecimal tax = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
            BigDecimal grandTotal = subtotal.add(tax);

            Font totalFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11);
            Paragraph totals = new Paragraph(String.format(
                    "Subtotal: Rs. %s%nTax (10%%): Rs. %s%nGrand Total: Rs. %s",
                    subtotal, tax, grandTotal), totalFont);
            totals.setAlignment(Element.ALIGN_RIGHT);
            totals.setSpacingBefore(16);
            document.add(totals);

            Paragraph signature = new Paragraph("Crop Deal Management Pvt Ltd.", metaFont);
            signature.setAlignment(Element.ALIGN_RIGHT);
            signature.setSpacingBefore(32);
            document.add(signature);

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate invoice PDF", e);
        }
    }
}
