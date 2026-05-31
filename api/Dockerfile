FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build

WORKDIR /src

COPY Cdg.sln .

COPY Cdg.API/Cdg.API.csproj Cdg.API/
COPY Cdg.Application/Cdg.Application.csproj Cdg.Application/
COPY Cdg.Core/Cdg.Core.csproj Cdg.Core/
COPY Cdg.Domain/Cdg.Domain.csproj Cdg.Domain/
COPY Cdg.Dto/Cdg.Dto.csproj Cdg.Dto/
COPY Cdg.Repository/Cdg.Repository.csproj Cdg.Repository/

RUN dotnet restore

COPY . .

RUN dotnet publish Cdg.API/Cdg.API.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime

WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080

EXPOSE 8080

ENTRYPOINT ["dotnet", "Cdg.API.dll"]
