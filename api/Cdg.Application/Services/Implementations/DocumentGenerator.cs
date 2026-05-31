using Cdg.Application.Enums;
using Cdg.Application.Services.Interfaces;
using System.Text;
using System.Text.RegularExpressions;

// OpenXml aliases
using OxmlPkg   = DocumentFormat.OpenXml.Packaging;
using OxmlWord  = DocumentFormat.OpenXml.Wordprocessing;
using OpenXml   = DocumentFormat.OpenXml;

// iText7 aliases
using iText.IO.Font;
using iTextPdf  = iText.Kernel.Pdf;
using iTextFont = iText.Kernel.Font;
using iTextDoc  = iText.Layout;
using iTextElem = iText.Layout.Element;
using iTextConst = iText.IO.Font.Constants;

namespace Cdg.Application.Services.Implementations
{
    public class DocumentGenerator : IDocumentGenerator
    {
        public Task<DocumentResult> GenerateAsync(
            string content, string originalFileName, Enums.DocumentType type) =>
            type switch
            {
                Enums.DocumentType.Pdf  => Task.FromResult(BuildPdf(content, originalFileName)),
                Enums.DocumentType.Word => Task.FromResult(BuildDocx(content, originalFileName)),
                _                       => Task.FromResult(BuildMarkdown(content)),
            };

        // Markdown
        private static DocumentResult BuildMarkdown(string content) =>
            new(Encoding.UTF8.GetBytes(content), "text/markdown; charset=utf-8", ".md");

        // PDF (itext7)
        private static DocumentResult BuildPdf(string content, string originalFileName)
        {
            using var ms     = new MemoryStream();
            var writer  = new iTextPdf.PdfWriter(ms);
            var pdfDoc  = new iTextPdf.PdfDocument(writer);
            var doc     = new iTextDoc.Document(pdfDoc);

            var boldFont   = CreatePdfFont(bold: true);
            var normalFont = CreatePdfFont(bold: false);

            var fileTitle = Path.GetFileNameWithoutExtension(originalFileName);
            doc.Add(new iTextElem.Paragraph($"Documentation: {fileTitle}")
                .SetFont(boldFont).SetFontSize(18).SetMarginBottom(14));

            foreach (var rawLine in content.Split('\n'))
            {
                var line = rawLine.TrimEnd();
                if (line.StartsWith("### "))
                    doc.Add(new iTextElem.Paragraph(line[4..]).SetFont(boldFont).SetFontSize(12).SetMarginTop(8));
                else if (line.StartsWith("## "))
                    doc.Add(new iTextElem.Paragraph(line[3..]).SetFont(boldFont).SetFontSize(14).SetMarginTop(10));
                else if (line.StartsWith("# "))
                    doc.Add(new iTextElem.Paragraph(line[2..]).SetFont(boldFont).SetFontSize(16).SetMarginTop(12));
                else if (string.IsNullOrWhiteSpace(line))
                    doc.Add(new iTextElem.Paragraph("").SetMarginTop(4));
                else
                    doc.Add(new iTextElem.Paragraph(StripInlineMarkdown(line))
                        .SetFont(normalFont).SetFontSize(11));
            }

            doc.Close();
            return new DocumentResult(ms.ToArray(), "application/pdf", ".pdf");
        }

        // DOCX (OpenXml) 
        private static DocumentResult BuildDocx(string content, string originalFileName)
        {
            using var ms = new MemoryStream();
            using (var wordDoc = OxmlPkg.WordprocessingDocument.Create(
                ms, OpenXml.WordprocessingDocumentType.Document, true))
            {
                var mainPart = wordDoc.AddMainDocumentPart();
                mainPart.Document = new OxmlWord.Document();
                var body = mainPart.Document.AppendChild(new OxmlWord.Body());

                var fileTitle = Path.GetFileNameWithoutExtension(originalFileName);
                body.AppendChild(MakeParagraph($"Documentation: {fileTitle}", bold: true, fontSize: "36"));

                foreach (var rawLine in content.Split('\n'))
                {
                    var line = rawLine.TrimEnd();
                    if (line.StartsWith("### "))
                        body.AppendChild(MakeParagraph(line[4..], bold: true, fontSize: "24"));
                    else if (line.StartsWith("## "))
                        body.AppendChild(MakeParagraph(line[3..], bold: true, fontSize: "28"));
                    else if (line.StartsWith("# "))
                        body.AppendChild(MakeParagraph(line[2..], bold: true, fontSize: "32"));
                    else
                        body.AppendChild(MakeParagraph(StripInlineMarkdown(line), bold: false, fontSize: "22"));
                }

                mainPart.Document.Save();
            }

            return new DocumentResult(ms.ToArray(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                ".docx");
        }

        // Helpers 
        private static OxmlWord.Paragraph MakeParagraph(string text, bool bold, string fontSize)
        {
            var runProps = new OxmlWord.RunProperties();
            if (bold) runProps.AppendChild(new OxmlWord.Bold());
            runProps.AppendChild(new OxmlWord.RunFonts
            {
                Ascii = "Arial",
                HighAnsi = "Arial",
                EastAsia = "Arial",
                ComplexScript = "Arial",
            });
            runProps.AppendChild(new OxmlWord.FontSize { Val = fontSize });

            var run = new OxmlWord.Run();
            run.AppendChild(runProps);
            run.AppendChild(new OxmlWord.Text(text)
            {
                Space = OpenXml.SpaceProcessingModeValues.Preserve
            });

            var para = new OxmlWord.Paragraph();
            para.AppendChild(run);
            return para;
        }

        private static string StripInlineMarkdown(string line)
        {
            line = Regex.Replace(line, @"\*\*(.+?)\*\*", "$1");
            line = Regex.Replace(line, @"\*(.+?)\*",     "$1");
            line = Regex.Replace(line, @"`(.+?)`",       "$1");
            return line;
        }

        private static iTextFont.PdfFont CreatePdfFont(bool bold)
        {
            var fontPath = GetPdfFontPath(bold);
            if (fontPath != null)
            {
                try
                {
                    return iTextFont.PdfFontFactory.CreateFont(fontPath, PdfEncodings.IDENTITY_H);
                }
                catch
                {
                    // fallback to built-in font if embedding fails.
                }
            }

            return iTextFont.PdfFontFactory.CreateFont(
                bold ? iTextConst.StandardFonts.HELVETICA_BOLD : iTextConst.StandardFonts.HELVETICA);
        }

        private static string? GetPdfFontPath(bool bold)
        {
            var fileName = bold ? "NotoSans-Bold.ttf" : "NotoSans-Regular.ttf";
            foreach (var directory in GetPdfFontDirectories())
            {
                var path = Path.Combine(directory, fileName);
                if (File.Exists(path))
                    return path;
            }

            return null;
        }

        private static IEnumerable<string> GetPdfFontDirectories()
        {
            return new[]
            {
                Path.Combine(AppContext.BaseDirectory, "fonts"),
                Path.Combine(AppContext.BaseDirectory, "assets", "fonts"),
                Environment.GetFolderPath(Environment.SpecialFolder.Fonts),
                "/usr/share/fonts/truetype/noto",
                "/usr/share/fonts/truetype/dejavu",
                "/usr/share/fonts/truetype/liberation2",
                "/usr/share/fonts",
                "/Library/Fonts",
                "/System/Library/Fonts",
            }
            .Where(path => !string.IsNullOrWhiteSpace(path))
            .Distinct(StringComparer.OrdinalIgnoreCase);
        }
    }
}
