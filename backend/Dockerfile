# Build context: ./backend (repository backend folder)
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY global.json Directory.Build.props ClaudeChatbot.sln ./
COPY src/ ./src/

RUN dotnet restore src/ClaudeChatbot.Api/ClaudeChatbot.Api.csproj
RUN dotnet publish src/ClaudeChatbot.Api/ClaudeChatbot.Api.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app

RUN mkdir -p /app/logs && chmod 777 /app/logs

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_FORWARDEDHEADERS_ENABLED=true

EXPOSE 8080

ENTRYPOINT ["dotnet", "ClaudeChatbot.Api.dll"]
