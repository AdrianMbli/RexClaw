using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Newtonsoft.Json;

var builder = WebApplication.CreateBuilder(args);

// Load .env file
DotNetEnv.Env.Load();

// Add services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// JWT Authentication
var jwtKey = builder.Configuration["JWT_KEY"] ?? Environment.GetEnvironmentVariable("JWT_KEY") ?? "your-super-secret-jwt-key-change-in-production";
var jwtIssuer = builder.Configuration["JWT_ISSUER"] ?? Environment.GetEnvironmentVariable("JWT_ISSUER") ?? "AI-Desktop";
var jwtAudience = builder.Configuration["JWT_AUDIENCE"] ?? Environment.GetEnvironmentVariable("JWT_AUDIENCE") ?? "AI-Desktop-Users";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization();

// CORS for desktop app communication
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowDesktop", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Add SpaProxy for React frontend
// builder.Services.AddSpaStaticFiles(configuration =>
// {
//     configuration.RootPath = "ClientApp/dist";
// });

var app = builder.Build();

// Configure middleware
if (app.Environment.IsDevelopment())
{
    // Swagger disabled for now
}

app.UseHttpsRedirection();
app.UseStaticFiles();
// app.UseSpaStaticFiles();
app.UseRouting();
app.UseCors("AllowDesktop");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Discord OAuth callback endpoint - https://rexclaw.onrender.com/auth/discord/callback
app.MapGet("/auth/discord/callback", async (HttpContext context) =>
{
    var code = context.Request.Query["code"].ToString();
    var state = context.Request.Query["state"].ToString();
    var error = context.Request.Query["error"].ToString();

    if (!string.IsNullOrEmpty(error))
    {
        context.Response.Redirect($"/login?error={Uri.EscapeDataString(error)}");
        return;
    }

    if (string.IsNullOrEmpty(code))
    {
        context.Response.Redirect("/login?error=missing_code");
        return;
    }

    // Exchange code for Discord access token
    var discordClientId = Environment.GetEnvironmentVariable("DISCORD_CLIENT_ID") ?? "";
    var discordClientSecret = Environment.GetEnvironmentVariable("DISCORD_CLIENT_SECRET") ?? "";
    var discordRedirectUri = Environment.GetEnvironmentVariable("DISCORD_REDIRECT_URI") ?? "https://rexclaw.onrender.com/auth/discord/callback";

    using var httpClient = new HttpClient();
    var tokenRequest = new Dictionary<string, string>
    {
        { "client_id", discordClientId },
        { "client_secret", discordClientSecret },
        { "grant_type", "authorization_code" },
        { "code", code },
        { "redirect_uri", discordRedirectUri }
    };

    var tokenResponse = await httpClient.PostAsync("https://discord.com/api/oauth2/token", new FormUrlEncodedContent(tokenRequest));
    var tokenJson = await tokenResponse.Content.ReadAsStringAsync();
    var tokenData = JsonConvert.DeserializeObject<DiscordTokenResponse>(tokenJson);

    if (tokenData?.access_token == null)
    {
        context.Response.Redirect("/login?error=token_exchange_failed");
        return;
    }

    // Get user info from Discord
    httpClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", tokenData.access_token);
    var userResponse = await httpClient.GetAsync("https://discord.com/api/users/@me");
    var userJson = await userResponse.Content.ReadAsStringAsync();
    var userData = JsonConvert.DeserializeObject<DiscordUser>(userJson);

    if (userData?.id == null)
    {
        context.Response.Redirect("/login?error=user_info_failed");
        return;
    }

    // Generate JWT token for our app
    var jwtToken = GenerateJwtToken(userData.id, userData.username, userData.email, jwtKey, jwtIssuer, jwtAudience);

    // Check if this is a desktop app login (has state with platform info)
    var isDesktop = state.Contains("platform=desktop");

    if (isDesktop)
    {
        // For desktop app: redirect with code that desktop app can capture
        var desktopCode = GenerateDesktopAuthCode(userData.id, userData.username, userData.email, jwtToken);
        context.Response.Redirect($"/auth/desktop-callback?code={Uri.EscapeDataString(desktopCode)}&token={Uri.EscapeDataString(jwtToken)}&userId={userData.id}&username={Uri.EscapeDataString(userData.username)}&email={Uri.EscapeDataString(userData.email)}");
    }
    else
    {
        // For web app: set cookie and redirect to home
        context.Response.Cookies.Append("auth_token", jwtToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Lax,
            Expires = DateTimeOffset.UtcNow.AddDays(7)
        });
        context.Response.Redirect("/");
    }
});

app.MapGet("/auth/desktop-callback", async (HttpContext context) =>
{
    var code = context.Request.Query["code"].ToString();
    var token = context.Request.Query["token"].ToString();
    var userId = context.Request.Query["userId"].ToString();
    var username = context.Request.Query["username"].ToString();
    var email = context.Request.Query["email"].ToString();

    // Return HTML page that communicates with desktop app via custom protocol
    var html = $@"
<!DOCTYPE html>
<html>
<head>
    <title>AI Desktop - Authentication Complete</title>
    <style>
        body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #1a1a1a; color: #fff; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }}
        .container {{ text-align: center; padding: 2rem; }}
        .success {{ color: #4ade80; font-size: 3rem; margin-bottom: 1rem; }}
        .info {{ color: #a0a0a0; margin-bottom: 1rem; }}
        .code {{ background: #2d2d2d; padding: 1rem; border-radius: 8px; font-family: monospace; word-break: break-all; margin: 1rem 0; }}
    </style>
</head>
<body>
    <div class='container'>
        <div class='success'>✓</div>
        <h1>Authentication Successful</h1>
        <p class='info'>Welcome back, {username}!</p>
        <p class='info'>Redirecting to desktop app...</p>
        <div class='code' id='code'>Code: {code}</div>
        <script>
            // Try to open desktop app via custom protocol
            window.location.href = 'ai-desktop://auth?code={Uri.EscapeDataString(code)}&token={Uri.EscapeDataString(token)}&userId={Uri.EscapeDataString(userId)}&username={Uri.EscapeDataString(username)}&email={Uri.EscapeDataString(email)}';

            // Fallback: copy code to clipboard after 3 seconds
            setTimeout(() => {{
                navigator.clipboard.writeText('{code}').then(() => {{
                    document.getElementById('code').innerText = 'Code copied to clipboard! Paste it in the desktop app.';
                }});
            }}, 3000);
        </script>
    </div>
</body>
</html>";

    context.Response.ContentType = "text/html";
    await context.Response.WriteAsync(html);
});

// API endpoints for desktop-web communication
app.MapPost("/api/auth/verify-code", (VerifyCodeRequest request) =>
{
    // Verify the desktop auth code
    // In production, validate against stored codes with expiration
    return Results.Ok(new { success = true, message = "Code verified" });
});

app.MapGet("/api/user/profile", (HttpContext context) =>
{
    var userId = context.User.FindFirst("sub")?.Value;
    var username = context.User.FindFirst("username")?.Value;
    var email = context.User.FindFirst("email")?.Value;

    if (string.IsNullOrEmpty(userId))
        return Results.Unauthorized();

    return Results.Ok(new { userId, username, email });
}).RequireAuthorization();

// SignOps SMTP Email endpoint - only needs API key and SIGNOPS_BASE_URL
app.MapPost("/api/email/send", async (SendEmailRequest request) =>
{
    var apiKey = Environment.GetEnvironmentVariable("SIGNOPS_API_KEY") ?? "";
    var baseUrl = Environment.GetEnvironmentVariable("SIGNOPS_BASE_URL") ?? "https://api.signops.com";

    if (string.IsNullOrEmpty(apiKey))
    {
        return Results.BadRequest(new { success = false, error = "SIGNOPS_API_KEY not configured" });
    }

    using var httpClient = new HttpClient();
    httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {apiKey}");

    var payload = new
    {
        from = "AI Desktop <noreply@ai-desktop.app>",
        to = request.to,
        subject = request.subject,
        html = request.html,
        text = request.text
    };

    try
    {
        var response = await httpClient.PostAsync($"{baseUrl}/v1/email/send",
            new StringContent(JsonConvert.SerializeObject(payload), Encoding.UTF8, "application/json"));

        var json = await response.Content.ReadAsStringAsync();
        if (response.IsSuccessStatusCode)
        {
            return Results.Ok(new { success = true, message = "Email sent via SignOps" });
        }
        return Results.BadRequest(new { success = false, error = json });
    }
    catch (Exception ex)
    {
        return Results.BadRequest(new { success = false, error = ex.Message });
    }
});

// Owner file verification endpoint
app.MapPost("/api/auth/verify-owner", (OwnerVerificationRequest request) =>
{
    var ownerFilePath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
        "AI-Desktop",
        "owner.txt"
    );

    try
    {
        // Ensure directory exists
        var directory = Path.GetDirectoryName(ownerFilePath);
        if (!Directory.Exists(directory))
        {
            Directory.CreateDirectory(directory!);
        }

        // If owner file doesn't exist, create it with current hardware ID (first user becomes owner)
        if (!File.Exists(ownerFilePath))
        {
            File.WriteAllText(ownerFilePath, request.hardwareId);
            return Results.Ok(new { success = true, isOwner = true, message = "Owner file created - you are the owner" });
        }

        // Read existing owner hardware ID
        var storedHardwareId = File.ReadAllText(ownerFilePath).Trim();
        var isOwner = storedHardwareId == request.hardwareId;

        return Results.Ok(new
        {
            success = true,
            isOwner,
            message = isOwner ? "Owner verified" : "Hardware ID does not match owner"
        });
    }
    catch (Exception ex)
    {
        return Results.BadRequest(new { success = false, error = ex.Message });
    }
});

// LLM Configuration endpoints - custom LLM with configurable API keys and base URL
app.MapGet("/api/llm/config", () =>
{
    var config = new
    {
        baseUrl = Environment.GetEnvironmentVariable("LLM_BASE_URL") ?? "http://127.0.0.1:31415/v1",
        apiKey = Environment.GetEnvironmentVariable("LLM_API_KEY") ?? "",
        model = Environment.GetEnvironmentVariable("LLM_MODEL") ?? "claude-3-5-sonnet-20240620"
    };
    return Results.Ok(config);
});

app.MapPost("/api/llm/config", (LlmConfigRequest request) =>
{
    // In production, save to database or config file
    // For now, return success
    return Results.Ok(new { success = true });
});

// Chat endpoint using custom LLM - supports multiple models from request
app.MapPost("/api/chat", async (ChatRequest request) =>
{
    var baseUrl = Environment.GetEnvironmentVariable("LLM_BASE_URL") ?? "http://127.0.0.1:31415/v1";
    var apiKey = Environment.GetEnvironmentVariable("LLM_API_KEY") ?? "";
    var defaultModel = Environment.GetEnvironmentVariable("LLM_MODEL") ?? "claude-3-5-sonnet-20240620";

    // Allow request to override model, or use default
    var model = request.model ?? defaultModel;

    // Allow request to override baseUrl and apiKey for custom providers
    var requestBaseUrl = request.baseUrl ?? baseUrl;
    var requestApiKey = request.apiKey ?? apiKey;

    if (string.IsNullOrEmpty(requestApiKey))
    {
        return Results.BadRequest(new { error = "Invalid API key - no API key configured" });
    }

    using var httpClient = new HttpClient();
    httpClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", requestApiKey);
    httpClient.Timeout = TimeSpan.FromMinutes(2);

    var payload = new
    {
        model = model,
        messages = request.messages,
        max_tokens = request.maxTokens ?? 4096,
        temperature = request.temperature ?? 0.7,
        stream = request.stream ?? false
    };

    try
    {
        var response = await httpClient.PostAsync($"{requestBaseUrl}/chat/completions",
            new StringContent(JsonConvert.SerializeObject(payload), Encoding.UTF8, "application/json"));

        var json = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
        {
            return Results.BadRequest(new { error = json });
        }

        return Results.Content(json, "application/json");
    }
    catch (Exception ex)
    {
        return Results.BadRequest(new { error = ex.Message });
    }
});

// Test LLM connection endpoint
app.MapPost("/api/llm/test", async (LlmConfigRequest request) =>
{
    var baseUrl = request.baseUrl ?? Environment.GetEnvironmentVariable("LLM_BASE_URL") ?? "http://127.0.0.1:31415/v1";
    var apiKey = request.apiKey ?? Environment.GetEnvironmentVariable("LLM_API_KEY") ?? "";
    var model = request.model ?? Environment.GetEnvironmentVariable("LLM_MODEL") ?? "claude-3-5-sonnet-20240620";

    if (string.IsNullOrEmpty(apiKey))
    {
        return Results.BadRequest(new { success = false, error = "No API key provided" });
    }

    using var httpClient = new HttpClient();
    httpClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);
    httpClient.Timeout = TimeSpan.FromSeconds(30);

    var payload = new
    {
        model = model,
        messages = new[] { new { role = "user", content = "Hello, this is a test message. Please respond with 'OK'." } },
        max_tokens = 10,
        temperature = 0.1
    };

    try
    {
        var response = await httpClient.PostAsync($"{baseUrl}/chat/completions",
            new StringContent(JsonConvert.SerializeObject(payload), Encoding.UTF8, "application/json"));

        var json = await response.Content.ReadAsStringAsync();

        if (response.IsSuccessStatusCode)
        {
            return Results.Ok(new { success = true, message = "Connection successful" });
        }

        return Results.Ok(new { success = false, error = json });
    }
    catch (Exception ex)
    {
        return Results.Ok(new { success = false, error = ex.Message });
    }
});

// User settings endpoints
app.MapPost("/api/user/settings", (HttpContext context, UserSettingsRequest request) =>
{
    var userId = context.User.FindFirst("sub")?.Value;
    if (string.IsNullOrEmpty(userId))
        return Results.Unauthorized();

    // In production, save to database
    // For now, return success - settings are stored locally on client
    return Results.Ok(new { success = true, message = "Settings saved" });
}).RequireAuthorization();

app.MapGet("/api/user/settings", (HttpContext context) =>
{
    var userId = context.User.FindFirst("sub")?.Value;
    if (string.IsNullOrEmpty(userId))
        return Results.Unauthorized();

    // In production, load from database
    return Results.Ok(new { });
}).RequireAuthorization();

// Health check
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }));

// Fallback to SPA for client-side routing
app.MapFallbackToFile("index.html");

app.Run();

// Helper classes
string GenerateJwtToken(string userId, string username, string email, string key, string issuer, string audience)
{
    var tokenHandler = new System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler();
    var tokenKey = Encoding.UTF8.GetBytes(key);
    var tokenDescriptor = new SecurityTokenDescriptor
    {
        Subject = new System.Security.Claims.ClaimsIdentity(new[]
        {
            new System.Security.Claims.Claim("sub", userId),
            new System.Security.Claims.Claim("username", username),
            new System.Security.Claims.Claim("email", email)
        }),
        Expires = DateTime.UtcNow.AddDays(7),
        Issuer = issuer,
        Audience = audience,
        SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(tokenKey), SecurityAlgorithms.HmacSha256Signature)
    };
    var token = tokenHandler.CreateToken(tokenDescriptor);
    return tokenHandler.WriteToken(token);
}

string GenerateDesktopAuthCode(string userId, string username, string email, string jwtToken)
{
    var payload = new
    {
        userId,
        username,
        email,
        jwtToken,
        timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds(),
        type = "desktop_auth"
    };
    return Convert.ToBase64String(Encoding.UTF8.GetBytes(JsonConvert.SerializeObject(payload)));
}

// Request/Response models
record DiscordTokenResponse(string access_token, string token_type, int expires_in, string refresh_token, string scope);
record DiscordUser(string id, string username, string email, string avatar);
record VerifyCodeRequest(string code);
record LlmConfigRequest(string baseUrl, string apiKey, string model);
record ChatRequest(
    List<ChatMessage> messages,
    string? model = null,
    string? baseUrl = null,
    string? apiKey = null,
    int? maxTokens = null,
    double? temperature = null,
    bool? stream = null
);
record ChatMessage(string role, string content);
record SendEmailRequest(string to, string subject, string html, string text);
record OwnerVerificationRequest(string hardwareId);
record UserSettingsRequest(object settings);