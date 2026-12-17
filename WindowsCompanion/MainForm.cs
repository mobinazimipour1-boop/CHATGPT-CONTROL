namespace ChatGPTControl.Windows;

public sealed class MainForm : Form
{
    private readonly Label status = new()
    {
        AutoSize = true,
        Text = "وضعیت: برنامه اجرا شد",
        Font = new Font("Segoe UI", 12, FontStyle.Bold)
    };

    public MainForm()
    {
        Text = "JARVIS — Windows Companion";
        Width = 520;
        Height = 260;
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
            Width = 440,
            Height = 90,
            Text = "این نسخهٔ اولیه فقط پنجرهٔ برنامه و وضعیت اجرا را نمایش می‌دهد. " +
                   "هیچ تصویر صفحه‌ای ضبط یا ارسال نمی‌کند، به موس و صفحه‌کلید دسترسی ندارد، " +
                   "فرمان سیستمی اجرا نمی‌کند و در پس‌زمینه به اینترنت وصل نمی‌شود.",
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
        layout.Controls.Add(explanation);
        layout.Controls.Add(closeButton);
        Controls.Add(layout);
    }
}
