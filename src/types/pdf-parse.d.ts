declare module "pdf-parse" {
  type PDFParseResult = {
    text: string;
  };

  export default function pdfParse(dataBuffer: Buffer): Promise<PDFParseResult>;
}
