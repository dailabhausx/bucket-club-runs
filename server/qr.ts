import QRCode from "qrcode";

/**
 * Generates a QR code as a base64 PNG data URL.
 * The encoded value is the verify URL containing the registration token,
 * so a generic phone camera can open the staff verify page directly.
 */
export async function generateQrDataUrl(verifyUrl: string): Promise<string> {
  return QRCode.toDataURL(verifyUrl, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 512,
    color: { dark: "#0A0A0A", light: "#FFFFFF" },
  });
}
