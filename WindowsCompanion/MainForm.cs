using System.Net;
using System.Security.Cryptography;

namespace ChatGPTControl.Windows;

public sealed class MainForm : Form
{
    private readonly Label status = new() { AutoSize = true, Text = "وضعیت: متوقف" };
    private readonly Label codeLabel = new() { AutoSize = true, Text = "کد جفت‌سازی: —", Font = new Font("Segoe UI", 13, FontStyle.Bold) };
    private readonly CheckBox allowControl = new() { AutoSize = true, Text = "اجازهٔ کنترل موس و صفحه‌کلید از آیفون را می‌دهم" };
    private readonly Button startButton = new() { Text = "شروع سرور محلی", AutoSize = true };
    private readonly Button stopButton = new() { Text = "قطع فوری اتصال", AutoSize = true, Enabled = false };
    private RemoteServer? server;
    private string pairingCode = "";

    public MainForm()
    {
        Text = "CHATGPT CONTROL — Windows Companion";
        Width = 560;
        Height = 270;
        StartPosition = FormStartPosition.CenterScreen;
        RightToLeft = RightToLeft.Yes;
        RightToLeftLayout = true;

        var info = new Label
        {
            AutoSize = false, Width = 500, Height = 58,
            Text = "این برنامه فقط در شبکهٔ محلی کار می‌کند. کد جفت‌سازی را فقط در آیفون خود وارد کنید. کنترل فقط وقتی فعال است که این گزینه را روشن کرده باشید.",
            TextAlign = ContentAlignment.MiddleRight
        };
        var layout = new FlowLayoutPanel
        {
            Dock = DockStyle.Fill, FlowDirection = FlowDirection.TopDown,
            WrapContents = false, Padding = new Padding(18), AutoScroll = true
        };
        layout.Controls.Add(info);
        layout.Controls.Add(status);
        layout.Controls.Add(codeLabel);
        layout.Controls.Add(allowControl);
        layout.Controls.Add(startButton);
        layout.Controls.Add(stopButton);
        Controls.Add(layout);

        startButton.Click += async (_, _) => await StartServer();
        stopButton.Click += (_, _) => StopServer();
        allowControl.CheckedChanged += (_, _) => server?.SetControlAllowed(allowControl.Checked);
        FormClosing += (_, _) => StopServer();
    }

    private async Task StartServer()
    {
        startButton.Enabled = false;
        try
        {
            pairingCode = RandomNumberGenerator.GetInt32(100000, 999999).ToString();
            server = new RemoteServer(pairingCode, allowControl.Checked, message =>
                BeginInvoke(() => status.Text = "وضعیت: " + message));
            await server.StartAsync();
            codeLabel.Text = "کد جفت‌سازی: " + pairingCode;
            status.Text = "وضعیت: آمادهٔ اتصال در شبکهٔ محلی (درگاه 8765)";
            stopButton.Enabled = true;
        }
        catch (Exception ex)
        {
            status.Text = "خطا: " + ex.Message;
            server = null;
            startButton.Enabled = true;
        }
    }

    private void StopServer()
    {
        server?.Dispose();
        server = null;
        pairingCode = "";
        codeLabel.Text = "کد جفت‌سازی: —";
        status.Text = "وضعیت: متوقف";
        startButton.Enabled = true;
        stopButton.Enabled = false;
    }
}
