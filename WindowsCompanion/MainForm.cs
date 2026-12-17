using System.Net.Http;

namespace ChatGPTControl.Windows;

public sealed class MainForm : Form
{
    private static readonly HttpClient Http = new()
    {
        Timeout = TimeSpan.FromSeconds(8)
    };

    private readonly Label status = new()
    {
        AutoSize = true,
        Text = "وضعیت برنامه: اجرا شد",
        Font = new Font("Segoe UI", 11, FontStyle.Bold)
    };

    private readonly Label serverStatus = new()
    {
        AutoSize = true,
        Text = "وضعیت سرور: در حال بررسی...",
        Font = new Font("Segoe UI", 11, FontStyle.Bold)
    };

    private readonly System.Windows.Forms.Timer connectionTimer = new()
    {
        Interval = 15000
    };

    private bool checkingConnection;

    public MainForm()
    {
        Text = "JARVIS — Windows Companion";
        Width = 560;
        Height = 310;
        StartPosition = FormStartPosition.CenterScreen;
        RightToLeft = RightToLeft.Yes;
        RightToLeftLayout = true;

        var heading = new Label
        {
            AutoSize = true,
            Text = "JARVIS برای ویندوز",
            Font = new Font("Segoe UI", 18, FontStyle.Bold)
        };

        var explanation = new Label
        {
            AutoSize = false,
            Width = 480,
            Height = 105,
            Text = "برنامه هر ۱۵ ثانیه دسترسی به نشانی سلامت سرور JARVIS را بررسی می‌کند " +
                   "و در صورت قطع ارتباط، خودکار دوباره تلاش می‌کند. این بررسی فقط وضعیت سرور را می‌خواند؛ " +
                   "هیچ تصویر صفحه، فایل، رمز یا فرمانی ارسال نمی‌شود و کنترل رایانه فعال نیست. " +
                   "اتصال مستقیم به ChatGPT هنوز پیاده‌سازی نشده است.",
            TextAlign = ContentAlignment.MiddleRight
        };

        var closeButton = new Button
        {
            Text = "بستن برنامه",
            AutoSize = true
        };
        closeButton.Click += (_, _) => Close();

        var layout = new FlowLayoutPanel
        {
            Dock = DockStyle.Fill,
            FlowDirection = FlowDirection.TopDown,
            WrapContents = false,
            Padding = new Padding(20),
            AutoScroll = true
        };

        layout.Controls.Add(heading);
        layout.Controls.Add(status);
        layout.Controls.Add(serverStatus);
        layout.Controls.Add(explanation);
        layout.Controls.Add(closeButton);
        Controls.Add(layout);

        connectionTimer.Tick += async (_, _) => await CheckServerAsync();
        Shown += async (_, _) =>
        {
            await CheckServerAsync();
            connectionTimer.Start();
        };
        FormClosed += (_, _) =>
        {
            connectionTimer.Stop();
            connectionTimer.Dispose();
        };
    }

    private async Task CheckServerAsync()
    {
        if (checkingConnection || IsDisposed)
            return;

        checkingConnection = true;
        serverStatus.Text = "وضعیت سرور: در حال بررسی...";
        try
        {
            using var response = await Http.GetAsync("https://chatgpt-control.onrender.com/healthz");
            if (response.IsSuccessStatusCode)
            {
                serverStatus.Text = "وضعیت سرور: در دسترس است";
                serverStatus.ForeColor = Color.DarkGreen;
            }
            else
            {
                serverStatus.Text = "وضعیت سرور: پاسخ ناموفق؛ تلاش مجدد خودکار";
                serverStatus.ForeColor = Color.DarkOrange;
            }
        }
        catch (HttpRequestException)
        {
            serverStatus.Text = "وضعیت سرور: قطع است؛ تلاش مجدد خودکار";
            serverStatus.ForeColor = Color.DarkOrange;
        }
        catch (TaskCanceledException)
        {
            serverStatus.Text = "وضعیت سرور: زمان اتصال تمام شد؛ تلاش مجدد خودکار";
            serverStatus.ForeColor = Color.DarkOrange;
        }
        finally
        {
            checkingConnection = false;
        }
    }
}
