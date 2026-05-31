using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using Cdg.Application.Authorization;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysOperations.Queries
{
    public class GetSysOperationQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Method { get; set; }
        public string? Api { get; set; }
        public string? Description { get; set; }
        public decimal? Type { get; set; }
        public Guid? FunctionId { get; set; }
    }

    public class GetOperationHandler : IRequestHandler<GetSysOperationQuery, ApiResponse>
    {
        private readonly ISysOperationRepository _repository;
        private readonly ISysFunctionOperationRepository _functionOperationRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetOperationHandler(
            ISysOperationRepository repository,
            IMapper mapper,
            IUnitOfWork unitOfWork,
            ISysFunctionOperationRepository functionOperationRepository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
            _functionOperationRepository = functionOperationRepository ?? throw new ArgumentNullException(nameof(functionOperationRepository));
        }

        public async Task<ApiResponse> Handle(GetSysOperationQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0)
                {
                    request.Take = 10;
                }

                IReadOnlyList<SysOperation> allRows = await _repository.GetAsync(
                    Specification.Predicate(request),
                    Specification.Order(),
                    (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(),
                    null,
                    null);

                List<SysOperation> filteredRows = (allRows ?? [])
                    .Where(x => !PublicOperationCatalog.IsPermissionBypassOperationCode(x.Code))
                    .ToList();

                int count = filteredRows.Count;
                List<SysOperationDto> lst = _mapper.Map<List<SysOperationDto>>(
                    filteredRows.Skip(request.Skip).Take(request.Take).ToList());

                if (request.FunctionId.HasValue)
                {
                    var assigned = await _functionOperationRepository.GetListByQuery(x => x.FunctionId == request.FunctionId) ?? [];
                    var assignedIds = assigned.Select(x => x.OperationId).ToHashSet();
                    lst = lst.Select(x =>
                    {
                        if (assignedIds.Contains(x.Id))
                        {
                            x.IsChecked = true;
                        }

                        return x;
                    }).OrderByDescending(x => x.IsChecked).ToList();
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetOperationHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
