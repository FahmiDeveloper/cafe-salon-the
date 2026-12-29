package com.cafe.salonthe.service;

import com.cafe.salonthe.entity.CafeTable;
import com.cafe.salonthe.repository.CafeTableRepository;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.EnumMap;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
public class QrCodeService {
    private final CafeTableRepository tables;
    private final String baseUrl;

    public QrCodeService(CafeTableRepository tables, @Value("${app.qr.base-url}") String baseUrl) {
        this.tables = tables;
        this.baseUrl = baseUrl;
    }

    public String tableUrl(int tableNumber) {
        return baseUrl.replaceAll("/+$", "") + "/carte?table=" + tableNumber;
    }

    public byte[] generatePng(int tableNumber) throws Exception {
        String url = tableUrl(tableNumber);
        Map<EncodeHintType, Object> hints = new EnumMap<>(EncodeHintType.class);
        hints.put(EncodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name());
        hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M);
        hints.put(EncodeHintType.MARGIN, 2);
        BitMatrix matrix = new QRCodeWriter().encode(url, BarcodeFormat.QR_CODE, 360, 360, hints);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        MatrixToImageWriter.writeToStream(matrix, "PNG", out);
        return out.toByteArray();
    }

    public byte[] generateAllZip() throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (ZipOutputStream zip = new ZipOutputStream(out)) {
            for (CafeTable table : tables.findAllByOrderByNumberAsc()) {
                zip.putNextEntry(new ZipEntry(String.format("QR-Table-%02d.png", table.getNumber())));
                zip.write(generatePng(table.getNumber()));
                zip.closeEntry();
            }
            String readme = "QR Codes des tables — Café & Salon de Thé\n\n" +
                    "Imprimez chaque PNG sur une carte A5 ou un chevalet de table.\n" +
                    "URL encodée : " + baseUrl.replaceAll("/+$", "") + "/carte?table=<numéro>\n" +
                    "Modifiez QR_BASE_URL dans application.yml (ou la variable d'environnement)\n" +
                    "avec le nom de domaine officiel du café avant l'impression définitive.\n";
            zip.putNextEntry(new ZipEntry("LISEZ-MOI.txt"));
            zip.write(readme.getBytes(StandardCharsets.UTF_8));
            zip.closeEntry();
        }
        return out.toByteArray();
    }
}
