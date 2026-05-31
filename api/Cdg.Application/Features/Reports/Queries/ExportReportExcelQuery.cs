using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using MediatR;
using OfficeOpenXml;
using OfficeOpenXml.Style;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Text;

namespace Cdg.Application.Features.Reports.Queries
{
    public class ExportReportExcelFileDto
    {
        public string FileName { get; set; } = string.Empty;
        public string ContentType { get; set; } = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        public string Base64 { get; set; } = string.Empty;
    }

    public class ExportReportExcelQuery : BaseQuery, IRequest<ApiResponse>
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class ExportReportExcelHandler : IRequestHandler<ExportReportExcelQuery, ApiResponse>
    {
        private readonly IReportRepository _repository;
        private readonly IUnitOfWork _unitOfWork;

        private static readonly Dictionary<int, string> TypeNames = new()
        {
            { 1, "Báo cáo tháng" }, { 2, "Báo cáo quý" }, { 3, "Báo cáo năm" },
        };
        private static readonly Dictionary<int, string> MonthNames = Enumerable.Range(1, 12)
            .ToDictionary(i => i, i => $"Tháng {i}");
        private static readonly Dictionary<int, string> QuarterNames = new()
        {
            { 1, "Quý 1" }, { 2, "Quý 2" }, { 3, "Quý 3" }, { 4, "Quý 4" },
        };
        private static readonly Dictionary<int, string> StatusNames = new()
        {
            { 0, "Nháp" }, { 1, "Đã nộp" }, { 2, "Đã duyệt" }, { -1, "Đã hủy" },
        };

        public ExportReportExcelHandler(IReportRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(ExportReportExcelQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Ids == null || request.Ids.Count == 0)
                    return new ApiResponse(true, 101, "Chưa chọn báo cáo để xuất Excel.");

                var reports = await _repository.GetListByQuery(x => request.Ids.Contains(x.Id), Specification.Include(), null);

                if (!reports.Any())
                    return new ApiResponse(true, 101, "Không tìm thấy báo cáo để xuất Excel.");

                var orderedReports = request.Ids
                    .Select(id => reports.FirstOrDefault(x => x.Id == id))
                    .Where(x => x != null)
                    .ToList();

                var files = new List<ExportReportExcelFileDto>();
                foreach (var report in orderedReports)
                {
                    if (report == null) continue;
                    var bytes = BuildDetailExcel(report);
                    files.Add(new ExportReportExcelFileDto
                    {
                        FileName = $"BaoCao_{SanitizeFileName(report.Name)}_{DateTime.Now:yyyyMMdd_HHmmss}.xlsx",
                        ContentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                        Base64 = Convert.ToBase64String(bytes)
                    });
                }

                return new ApiResponse(false, 200, "Xuất Excel thành công!", files, files.Count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("ExportReportExcelHandler", ex);
                return new ApiResponse(true, 101, "Xuất Excel thất bại.");
            }
        }

        private static byte[] BuildDetailExcel(Report report)
        {
            ExcelPackage.LicenseContext = LicenseContext.NonCommercial;
            using var package = new ExcelPackage();
            var ws = package.Workbook.Worksheets.Add("Số liệu");

            ws.Cells[1, 1].Value = "BÁO CÁO TỔNG HỢP SỐ LIỆU";
            ws.Cells[1, 1, 1, 5].Merge = true;
            ws.Cells[1, 1].Style.Font.Bold = true;
            ws.Cells[1, 1].Style.Font.Size = 14;
            ws.Cells[1, 1].Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;

            int infoRow = 3;
            void WriteInfo(int r, string label, string? value)
            {
                ws.Cells[r, 1].Value = label;
                ws.Cells[r, 1].Style.Font.Bold = true;
                ws.Cells[r, 2].Value = value ?? "—";
                ws.Cells[r, 2, r, 5].Merge = true;
            }

            WriteInfo(infoRow + 0, "Tên báo cáo:", report.Name);
            WriteInfo(infoRow + 1, "Loại báo cáo:", TypeNames.GetValueOrDefault((int)report.TypeReport, "—"));
            WriteInfo(infoRow + 2, "Kỳ:", GetPeriodName((int)report.TypeReport, (int?)report.Period));
            WriteInfo(infoRow + 3, "Năm:", report.Year.ToString());
            WriteInfo(infoRow + 4, "Trạng thái:", StatusNames.GetValueOrDefault((int)report.Status, "—"));

            int headerRow = infoRow + 6;
            string[] headers = { "STT", "Chỉ tiêu", "Giá trị", "Đơn vị", "Ghi chú" };
            for (int c = 0; c < headers.Length; c++)
            {
                var cell = ws.Cells[headerRow, c + 1];
                cell.Value = headers[c];
                cell.Style.Font.Bold = true;
                cell.Style.Fill.PatternType = ExcelFillStyle.Solid;
                cell.Style.Fill.BackgroundColor.SetColor(Color.FromArgb(68, 114, 196));
                cell.Style.Font.Color.SetColor(Color.White);
                cell.Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;
                cell.Style.Border.BorderAround(ExcelBorderStyle.Thin);
            }

            int row = headerRow + 1;
            var details = report.ReportDetails.OrderBy(d => d.OrderIndex).ToList();
            for (int i = 0; i < details.Count; i++)
            {
                var d = details[i];
                ws.Cells[row, 1].Value = i + 1;
                ws.Cells[row, 2].Value = d.IndicatorName;
                ws.Cells[row, 3].Value = (double?)d.Value ?? 0;
                ws.Cells[row, 4].Value = d.Unit;
                ws.Cells[row, 5].Value = d.Note;

                ws.Cells[row, 1].Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;
                ws.Cells[row, 3].Style.HorizontalAlignment = ExcelHorizontalAlignment.Right;
                ws.Cells[row, 3].Style.Numberformat.Format = "#,##0.##";
                ws.Cells[row, 4].Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;

                for (int c = 1; c <= 5; c++)
                    ws.Cells[row, c].Style.Border.BorderAround(ExcelBorderStyle.Thin);

                if (row % 2 == 0)
                {
                    ws.Cells[row, 1, row, 5].Style.Fill.PatternType = ExcelFillStyle.Solid;
                    ws.Cells[row, 1, row, 5].Style.Fill.BackgroundColor.SetColor(Color.FromArgb(242, 242, 242));
                }

                row++;
            }

            ws.Column(1).Width = 8;
            ws.Column(2).Width = 42;
            ws.Column(3).Width = 16;
            ws.Column(4).Width = 12;
            ws.Column(5).Width = 30;

            return package.GetAsByteArray();
        }

        private static string GetPeriodName(int type, int? period)
        {
            if (type == 1) return MonthNames.GetValueOrDefault(period ?? 0, "—");
            if (type == 2) return QuarterNames.GetValueOrDefault(period ?? 0, "—");
            return "";
        }

        private static string SanitizeFileName(string? fileName)
        {
            var safe = string.IsNullOrWhiteSpace(fileName) ? "BaoCao" : fileName;
            var invalidChars = Path.GetInvalidFileNameChars();
            var builder = new StringBuilder(safe.Length);

            foreach (var ch in safe)
            {
                builder.Append(invalidChars.Contains(ch) ? '_' : ch);
            }

            return builder.ToString();
        }
    }
}
