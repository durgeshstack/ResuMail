import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import * as pdfParse from 'pdf-parse';
import * as pdfjsLib from 'pdfjs-dist';

export async function extractTextFromDocx(fileBuffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    const cleanText = result.value
      .replace(/\n\s*\n/g, '\n') 
      .trim();
    return cleanText;
  } catch (error) {
    console.error('Error parsing .docx file:', error);
    throw new Error('Failed to parse Word document text.');
  }
}

export async function extractTextFromPdf(fileBuffer: Buffer): Promise<string> {
  try {
    const parser = new PDFParse({ data: fileBuffer });
    const result = await parser.getText();
    await parser.destroy(); 
    
    return result.text.replace(/\n\s*\n/g, '\n').trim();
  } catch (error) {
    throw new Error('PDF parsing failed.');
  }
}



export async function extractTextFromResume(fileBuffer: Buffer, fileName: string): Promise<string> {
  const extension = fileName.split('.').pop()?.toLowerCase();

  if (extension === 'docx') {
    return await extractTextFromDocx(fileBuffer);
  } else if (extension === 'pdf') {
    return await extractTextFromPdf(fileBuffer);
  } else {
    throw new Error(`Unsupported file type (.${extension}). Please upload a PDF or DOCX.`);
  }
}

export async function extractLinksFromDocx(fileBuffer: Buffer): Promise<string[]> {
  try {
    // Convert to HTML so that hidden markdown anchor links become raw <a href="..."> tags
    const { value: html } = await mammoth.convertToHtml({ buffer: fileBuffer });
    
    const linkRegex = /href="([^"]+)"/g;
    const links: string[] = [];
    let match;

    while ((match = linkRegex.exec(html)) !== null) {
      links.push(match[1]);
    }

    return Array.from(new Set(links)).filter(url => url.startsWith('http'));
  } catch (error) {
    return [];
  }
}



export async function extractLinksFromPdf(fileBuffer: Buffer): Promise<string[]> {
  const links: string[] = [];

  try {
    // Strategy 1: Look for hidden Interactive Annotations (Hidden links behind words)
    const data = new Uint8Array(fileBuffer);
    const loadingTask = pdfjsLib.getDocument({ data });
    const pdf = await loadingTask.promise;
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const annotations = await page.getAnnotations();
      for (const anno of annotations) {
        if (anno.subtype === 'Link' && anno.url) {
          links.push(anno.url);
        }
      }
    }
  } catch (e) {
    console.log("Annotation parsing skipped or failed, moving to text scan...");
  }

  try {
    // Strategy 2: Raw Text Scan Fallback (Catches plain text links like "linkedin.com/in/...")
    const parse = (pdfParse as any).default || pdfParse;
    const pdfData = await parse(fileBuffer);
    
    // Regex matching standard URLs
    const urlRegex = /(https?:\/\/[^\s]+|(?:www\.)?linkedin\.com\/in\/[^\s]+|(?:www\.)?github\.com\/[^\s]+)/gi;
    let match;
    while ((match = urlRegex.exec(pdfData.text)) !== null) {
      let url = match[1];
      // Quick formatting cleanup if they omitted https://
      if (!url.startsWith('http')) url = 'https://' + url; 
      links.push(url);
    }
  } catch (e) {
    console.error("Text scan fallback failed:", e);
  }

  return Array.from(new Set(links)); // Deduplicate
}