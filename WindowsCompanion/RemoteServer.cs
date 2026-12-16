using System.Drawing;
using System.Drawing.Imaging;
using System.Net.WebSockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;

namespace ChatGPTControl.Windows;

internal sealed class RemoteServer : IDisposable
{
    private readonly string pairingCode;
    private readonly Action<string> status;
    private readonly WebApplication app;
    private volatile bool controlAllowed;
    private volatile bool stopped;

    public RemoteServer(string code, bool allow, Action<string> statusCallback)
    {
        pairingCode = code;
        controlAllowed = allow;
        status = statusCallback;

        var builder = WebApplication.CreateBuilder();
        builder.WebHost.UseUrls("http://0.0.0.0:8765");
        app = builder.Build();
        app.UseWebSockets();
        app.MapGet("/health", () => Results.Text("CHATGPT CONTROL companion ready"));
        app.Map("/remote", HandleRemote);
    }

    public void SetControlAllowed(bool allowed) => controlAllowed = allowed;
    public Task StartAsync() => app.StartAsync();

    private async Task HandleRemote(HttpContext context)
    {
        if (!context.WebSockets.IsWebSocketRequest ||
            !string.Equals(context.Request.Query["code"], pairingCode, StringComparison.Ordinal))
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return;
        }

        using var socket = await context.WebSockets.AcceptWebSocketAsync();
        status("آیفون متصل شد");
        using var linked = CancellationTokenSource.CreateLinkedTokenSource(context.RequestAborted);
        var receiveTask = ReceiveLoop(socket, linked.Token);
        try
        {
            while (!stopped && socket.State == WebSocketState.Open && !receiveTask.IsCompleted)
            {
                await SendFrame(socket, linked.Token);
                await Task.Delay(150, linked.Token);
            }
        }
        catch (OperationCanceledException) { }
        catch (WebSocketException) { }
        finally
        {
            linked.Cancel();
            try { await receiveTask; } catch { }
            status("اتصال آیفون قطع شد");
        }
    }

    private async Task ReceiveLoop(WebSocket socket, CancellationToken token)
    {
        var buffer = new byte[4096];
        while (!stopped && socket.State == WebSocketState.Open)
        {
            using var ms = new MemoryStream();
            WebSocketReceiveResult result;
            do
            {
                result = await socket.ReceiveAsync(buffer, token);
                if (result.MessageType == WebSocketMessageType.Close) return;
                if (result.MessageType != WebSocketMessageType.Text || ms.Length + result.Count > 8192) return;
                ms.Write(buffer, 0, result.Count);
            } while (!result.EndOfMessage);

            HandleCommand(Encoding.UTF8.GetString(ms.ToArray()));
        }
    }

    private void HandleCommand(string json)
    {
        if (!controlAllowed) return;
        try
        {
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;
            var type = root.GetProperty("type").GetString();
            if (type == "mouse")
            {
                var x = Math.Clamp(root.GetProperty("x").GetDouble(), 0, 1);
                var y = Math.Clamp(root.GetProperty("y").GetDouble(), 0, 1);
                var bounds = SystemInformation.VirtualScreen;
                SetCursorPos(bounds.Left + (int)(x * (bounds.Width - 1)), bounds.Top + (int)(y * (bounds.Height - 1)));
                var action = root.TryGetProperty("action", out var a) ? a.GetString() : "move";
                if (action == "click") mouse_event(0x0002, 0, 0, 0, UIntPtr.Zero);
                if (action == "click") mouse_event(0x0004, 0, 0, 0, UIntPtr.Zero);
            }
            else if (type == "key")
            {
                var key = root.GetProperty("key").GetInt32();
                if (key >= 0x30 && key <= 0x5A || key >= 0x60 && key <= 0x69 ||
                    key == 0x20 || key == 0x0D || key == 0x08 || key == 0x09 ||
                    key == 0x25 || key == 0x26 || key == 0x27 || key == 0x28)
                {
                    keybd_event((byte)key, 0, 0, UIntPtr.Zero);
                    keybd_event((byte)key, 0, 2, UIntPtr.Zero);
                }
            }
        }
        catch { /* Invalid commands are ignored. */ }
    }

    private static async Task SendFrame(WebSocket socket, CancellationToken token)
    {
        var bounds = SystemInformation.VirtualScreen;
        const int maxWidth = 1280;
        var scale = Math.Min(1.0, (double)maxWidth / Math.Max(1, bounds.Width));
        var width = Math.Max(1, (int)(bounds.Width * scale));
        var height = Math.Max(1, (int)(bounds.Height * scale));
        using var bitmap = new Bitmap(width, height);
        using (var capture = CaptureScreen(bounds))
        using (var graphics = Graphics.FromImage(bitmap))
        {
            graphics.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
            graphics.DrawImage(capture, new Rectangle(0, 0, width, height));
        }
        using var stream = new MemoryStream();
        var encoder = ImageCodecInfo.GetImageEncoders().First(x => x.MimeType == "image/jpeg");
        using var parameters = new EncoderParameters(1);
        parameters.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, 55L);
        bitmap.Save(stream, encoder, parameters);
        var payload = JsonSerializer.SerializeToUtf8Bytes(new
        {
            type = "frame",
            width,
            height,
            jpeg = Convert.ToBase64String(stream.ToArray())
        });
        await socket.SendAsync(payload, WebSocketMessageType.Text, true, token);
    }

    private static Bitmap CaptureScreen(Rectangle bounds)
    {
        var bitmap = new Bitmap(bounds.Width, bounds.Height);
        using var graphics = Graphics.FromImage(bitmap);
        graphics.CopyFromScreen(bounds.Location, Point.Empty, bounds.Size);
        return bitmap;
    }

    public void Dispose()
    {
        stopped = true;
        try { app.StopAsync(TimeSpan.FromSeconds(2)).GetAwaiter().GetResult(); } catch { }
        app.DisposeAsync().AsTask().GetAwaiter().GetResult();
    }

    [DllImport("user32.dll")] private static extern bool SetCursorPos(int x, int y);
    [DllImport("user32.dll")] private static extern void mouse_event(uint flags, uint dx, uint dy, uint data, UIntPtr extraInfo);
    [DllImport("user32.dll")] private static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extraInfo);
}