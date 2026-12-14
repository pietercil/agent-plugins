# Stack reference: .NET, Entity Framework, SQL

Extra search hints and Target Profile principles for .NET codebases with a relational database. Read together with the neutral default. Versions are examples; the Target Profile in `docs/agents/modernization.md` decides.

## Where to look

- **Build units:** `*.sln`, `*.csproj` (target framework, `ProjectReference`, `PackageReference`), `Directory.Build.props`, `global.json`. Old-style `.csproj` with `packages.config` = legacy packaging.
- **Entry points:** `Program.cs`, `Startup.cs`, `Global.asax`, controllers (`[ApiController]`, `Controller`), minimal API `Map*`, WCF `.svc`, hosted services (`IHostedService`, `BackgroundService`), Windows services, Hangfire/Quartz job registrations, message handlers.
- **Composition:** `ConfigureServices`, `IServiceCollection` registrations, third-party containers; static service locators.
- **Data access:** `DbContext` classes and `DbSet<T>`, `*.edmx`, migrations folders, `SqlConnection`/`SqlCommand`, Dapper calls, stored-procedure names, `.sql` scripts, views.
- **Configuration:** `appsettings*.json`, `web.config`/`app.config` (`connectionStrings`, `appSettings`), user secrets, `Options` classes, transform files.
- **Integrations:** `HttpClient`, `WebClient`, service references / `*.wsdl`, `SmtpClient`, queue SDK clients (Service Bus, RabbitMQ), file watchers.
- **Tests:** `*.Tests.csproj`, xUnit/NUnit/MSTest attributes, test base classes hitting a real database.

## Legacy smells to list

- `HttpContext.Current`, `static` state, `ConfigurationManager` read deep in business code.
- Business logic in controllers, code-behind, stored procedures or triggers.
- `DbContext` created inline or shared as a singleton; lazy loading surprises; raw SQL concatenation.
- `async` over sync (`.Result`, `.Wait()`), missing `CancellationToken`.
- Packages pinned to end-of-life frameworks.

## Target Profile additions (suggested)

- Supported .NET LTS version; SDK-style projects; nullable reference types on.
- `Microsoft.Extensions.DependencyInjection` and `Options` for configuration; no static service locators.
- Data access behind a repository or query Seam; EF Core migrations as the schema source of truth; no SQL string concatenation (parameterised only).
- `HttpClient` through `IHttpClientFactory` behind a Seam per external system.
- Characterization Tests at the Seam with an in-memory or containerised database populated from human-supplied fixtures.
- Structured logging (`ILogger`); health-check endpoint.

## Seam hints

Wrap the `DbContext` or SQL calls behind an interface; wrap each `HttpClient` use behind a typed client interface; wrap clock, file system and e-mail. Fixtures never come from production data; missing fixtures become Open Questions.
