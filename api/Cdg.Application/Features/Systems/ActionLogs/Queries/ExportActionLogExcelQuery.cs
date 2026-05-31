using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using MediatR;
using OfficeOpenXml;
using OfficeOpenXml.Style;
using System.Drawing;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Systems.ActionLogs.Queries
{
    public class ExportActionLogExcelQuery : BaseQuery, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public string? UserName { get; set; }
        public string? Action { get; set; }
        public string? Message { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
    }

    public class ExportActionLogExcelHandler : IRequestHandler<ExportActionLogExcelQuery, ApiResponse>
    {
        private readonly IActionLogRepository _repository;
        private readonly IUnitOfWork _unitOfWork;

        public ExportActionLogExcelHandler(IActionLogRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(ExportActionLogExcelQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var predicate = BuildPredicate(request);
                Func<IQueryable<ActionLog>, IOrderedQueryable<ActionLog>> orderBy = o => o.OrderByDescending(x => x.CreatedAt);
                var list = await _repository.GetListByQuery(predicate, null, orderBy);

                var bytes = BuildExcel(list?.ToList() ?? []);
                var fileName = $"NhatKyHoatDong_{DateTime.Now:yyyyMMdd_HHmmss}.xlsx";

                return new ApiResponse(false, 200, "Xuất Excel thành công!", new { 
                    Data = Convert.ToBase64String(bytes), 
                    Name = fileName }, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("ExportActionLogExcelHandler", ex);
                return new ApiResponse(true, 101, "Xuất Excel thất bại.");
            }
        }

        private static byte[] BuildExcel(List<ActionLog> list)
        {
            ExcelPackage.LicenseContext = LicenseContext.NonCommercial;
            using var package = new ExcelPackage();
            var ws = package.Workbook.Worksheets.Add("Nhật ký hoạt động");

            ws.Cells[1, 1].Value = "NHẬT KÝ HOẠT ĐỘNG";
            ws.Cells[1, 1, 1, 5].Merge = true;
            ws.Cells[1, 1].Style.Font.Bold = true;
            ws.Cells[1, 1].Style.Font.Size = 14;
            ws.Cells[1, 1].Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;

            string[] headers = { "STT", "Tên tài khoản", "Thao tác", "Mô tả", "Thời gian" };
            int headerRow = 3;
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
            for (int i = 0; i < list.Count; i++)
            {
                var d = list[i];
                ws.Cells[row, 1].Value = i + 1;
                ws.Cells[row, 2].Value = d.UserName;
                ws.Cells[row, 3].Value = d.Action;
                ws.Cells[row, 4].Value = d.Message;
                ws.Cells[row, 5].Value = d.CreatedAt.ToLocalTime().ToString("dd/MM/yyyy HH:mm:ss");

                ws.Cells[row, 1].Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;
                ws.Cells[row, 5].Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;
                ws.Cells[row, 4].Style.WrapText = true;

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
            ws.Column(2).Width = 22;
            ws.Column(3).Width = 28;
            ws.Column(4).Width = 55;
            ws.Column(5).Width = 22;

            return package.GetAsByteArray();
        }

        private static Expression<Func<ActionLog, bool>> BuildPredicate(ExportActionLogExcelQuery request)
        {
            Expression<Func<ActionLog, bool>> predicate = PredicateBuilder.True<ActionLog>();
            if (!string.IsNullOrEmpty(request.Filter))
                predicate = predicate.And(x => x.Action!.ToLower().Contains(request.Filter.ToLower()) 
                || x.UserName.ToLower().Contains(request.Filter.ToLower()));
            if (request.UserId.HasValue)
                predicate = predicate.And(x => x.UserId == request.UserId);
            if (request.FromDate.HasValue)
            {
                var from = DateTime.SpecifyKind(request.FromDate.Value.Date, DateTimeKind.Utc);
                predicate = predicate.And(x => x.CreatedAt >= from);
            }
            if (request.ToDate.HasValue)
            {
                var to = DateTime.SpecifyKind(request.ToDate.Value.Date.AddDays(1), DateTimeKind.Utc);
                predicate = predicate.And(x => x.CreatedAt < to);
            }
            return predicate;
        }
    }
}
