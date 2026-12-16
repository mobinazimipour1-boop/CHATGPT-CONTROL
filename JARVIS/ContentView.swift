import SwiftUI

struct ContentView: View {
    @State private var showConnectInfo = false
    @State private var showStopInfo = false
    @State private var showPermissionInfo = false
    @State private var command = ""
    @State private var messages: [String] = [
        "سلام! من JARVIS هستم. پنل کنترل آماده است؛ برای کنترل رایانه ابتدا باید برنامهٔ همراه ویندوز نصب و به‌صورت امن متصل شود."
    ]

    private let background = Color(red: 0.025, green: 0.045, blue: 0.085)
    private let panel = Color(red: 0.075, green: 0.11, blue: 0.17)
    private let cyan = Color(red: 0.25, green: 0.85, blue: 1.0)

    var body: some View {
        NavigationStack {
            ZStack {
                background.ignoresSafeArea()

                ScrollView {
                    VStack(spacing: 18) {
                        header
                        connectionCard
                        permissionsCard
                        remotePreview
                        assistantCard
                        footer
                    }
                    .padding(.horizontal, 18)
                    .padding(.top, 16)
                    .padding(.bottom, 28)
                }
            }
            .toolbar(.hidden, for: .navigationBar)
            .environment(\.layoutDirection, .rightToLeft)
        }
        .preferredColorScheme(.dark)
        .alert("اتصال هنوز آماده نیست", isPresented: $showConnectInfo) {
            Button("متوجه شدم", role: .cancel) { }
        } message: {
            Text("برای اتصال واقعی، ابتدا باید برنامهٔ همراه CHATGPT CONTROL روی رایانهٔ ویندوز نصب و اجرا شود. این نسخه هنوز ارتباط شبکه‌ای با رایانه ندارد.")
        }
        .alert("اتصالی برقرار نیست", isPresented: $showStopInfo) {
            Button("باشه", role: .cancel) { }
        } message: {
            Text("در حال حاضر نشست فعالی وجود ندارد؛ بنابراین چیزی برای قطع‌کردن نیست.")
        }
        .alert("دربارهٔ مجوزها", isPresented: $showPermissionInfo) {
            Button("باشه", role: .cancel) { }
        } message: {
            Text("هیچ دسترسی‌ای در پس‌زمینه فعال نیست. در نسخهٔ متصل، اشتراک‌گذاری صفحه و کنترل موس یا صفحه‌کلید فقط پس از اجازهٔ روشن کاربر و با امکان توقف فوری انجام می‌شود.")
        }
    }

    private var header: some View {
        VStack(spacing: 10) {
            ZStack {
                Circle()
                    .stroke(cyan.opacity(0.35), lineWidth: 1)
                    .frame(width: 82, height: 82)
                Image(systemName: "command")
                    .font(.system(size: 34, weight: .light))
                    .foregroundStyle(cyan)
            }
            Text("CHATGPT CONTROL")
                .font(.system(size: 23, weight: .bold, design: .rounded))
                .tracking(1.2)
                .foregroundStyle(.white)
                .minimumScaleFactor(0.75)
                .lineLimit(1)
            Text("دستیار کنترل رایانه با نام JARVIS")
                .font(.subheadline)
                .foregroundStyle(.white.opacity(0.65))
        }
        .frame(maxWidth: .infinity)
        .padding(.bottom, 4)
    }

    private var connectionCard: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Label("وضعیت اتصال", systemImage: "network")
                    .font(.headline)
                    .foregroundStyle(.white)
                Spacer()
                Text("آفلاین")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.orange)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 6)
                    .background(.orange.opacity(0.13), in: Capsule())
            }

            HStack(spacing: 12) {
                Image(systemName: "desktopcomputer")
                    .font(.system(size: 28))
                    .foregroundStyle(cyan)
                    .frame(width: 54, height: 54)
                    .background(cyan.opacity(0.10), in: RoundedRectangle(cornerRadius: 14))
                VStack(alignment: .leading, spacing: 4) {
                    Text("رایانهٔ ویندوز")
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(.white)
                    Text("هنوز برنامهٔ همراهی متصل نشده است")
                        .font(.caption)
                        .foregroundStyle(.white.opacity(0.55))
                }
                Spacer(minLength: 0)
            }

            Button {
                showConnectInfo = true
            } label: {
                Label("درخواست اتصال به رایانه", systemImage: "link")
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(.black)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 14)
                    .background(cyan, in: RoundedRectangle(cornerRadius: 14))
            }

            Button {
                showStopInfo = true
            } label: {
                Label("توقف اتصال", systemImage: "stop.circle")
                    .font(.subheadline.weight(.medium))
                    .foregroundStyle(.red.opacity(0.95))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 11)
                    .background(.red.opacity(0.09), in: RoundedRectangle(cornerRadius: 12))
            }
        }
        .padding(16)
        .background(panel, in: RoundedRectangle(cornerRadius: 20))
    }

    private var permissionsCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Label("مجوزهای کنترل", systemImage: "lock.shield")
                    .font(.headline)
                    .foregroundStyle(.white)
                Spacer()
                Text("غیرفعال")
                    .font(.caption.weight(.medium))
                    .foregroundStyle(.green)
            }
            permissionRow("مشاهدهٔ صفحه", icon: "rectangle.on.rectangle")
            permissionRow("کنترل موس", icon: "computermouse")
            permissionRow("کنترل صفحه‌کلید", icon: "keyboard")
            Button {
                showPermissionInfo = true
            } label: {
                Text("جزئیات امنیت و مجوزها")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(cyan)
                    .frame(maxWidth: .infinity, alignment: .trailing)
                    .padding(.top, 3)
            }
        }
        .padding(16)
        .background(panel, in: RoundedRectangle(cornerRadius: 20))
    }

    private func permissionRow(_ title: String, icon: String) -> some View {
        HStack(spacing: 10) {
            Image(systemName: icon)
                .foregroundStyle(.white.opacity(0.7))
                .frame(width: 24)
            Text(title)
                .font(.subheadline)
                .foregroundStyle(.white.opacity(0.85))
            Spacer()
            Image(systemName: "lock.fill")
                .font(.caption)
                .foregroundStyle(.white.opacity(0.35))
            Text("خاموش")
                .font(.caption)
                .foregroundStyle(.white.opacity(0.45))
        }
    }

    private var remotePreview: some View {
        VStack(alignment: .leading, spacing: 12) {
            Label("نمایش صفحهٔ رایانه", systemImage: "display")
                .font(.headline)
                .foregroundStyle(.white)

            VStack(spacing: 10) {
                Image(systemName: "monitor")
                    .font(.system(size: 42, weight: .ultraLight))
                    .foregroundStyle(cyan.opacity(0.8))
                Text("تصویر رایانه پس از اتصال نمایش داده می‌شود")
                    .font(.caption)
                    .foregroundStyle(.white.opacity(0.55))
                    .multilineTextAlignment(.center)
            }
            .frame(maxWidth: .infinity)
            .frame(height: 145)
            .background(background, in: RoundedRectangle(cornerRadius: 14))
            .overlay {
                RoundedRectangle(cornerRadius: 14)
                    .stroke(.white.opacity(0.08), style: StrokeStyle(lineWidth: 1, dash: [5]))
            }
        }
        .padding(16)
        .background(panel, in: RoundedRectangle(cornerRadius: 20))
    }

    private var assistantCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            Label("گفت‌وگو با JARVIS", systemImage: "sparkles")
                .font(.headline)
                .foregroundStyle(.white)

            ForEach(Array(messages.enumerated()), id: \.offset) { _, item in
                Text(item)
                    .font(.subheadline)
                    .foregroundStyle(.white.opacity(0.85))
                    .frame(maxWidth: .infinity, alignment: .trailing)
                    .padding(12)
                    .background(background, in: RoundedRectangle(cornerRadius: 13))
            }

            HStack(spacing: 8) {
                TextField("پیام یا فرمان را بنویس…", text: $command, axis: .vertical)
                    .lineLimit(1...3)
                    .textFieldStyle(.plain)
                    .foregroundStyle(.white)
                    .padding(12)
                    .background(background, in: RoundedRectangle(cornerRadius: 12))

                Button(action: sendMessage) {
                    Image(systemName: "arrow.up")
                        .font(.headline)
                        .foregroundStyle(.black)
                        .frame(width: 44, height: 44)
                        .background(cyan, in: RoundedRectangle(cornerRadius: 12))
                }
                .disabled(command.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                .opacity(command.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? 0.45 : 1)
            }
        }
        .padding(16)
        .background(panel, in: RoundedRectangle(cornerRadius: 20))
    }

    private var footer: some View {
        Text("نسخهٔ اولیهٔ رابط کاربری • اتصال و کنترل واقعی رایانه هنوز پیاده‌سازی نشده است.")
            .font(.caption2)
            .multilineTextAlignment(.center)
            .foregroundStyle(.white.opacity(0.4))
            .padding(.horizontal, 8)
    }

    private func sendMessage() {
        let value = command.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !value.isEmpty else { return }
        messages.append(value)
        messages.append("پیام دریافت شد. برای اجرای فرمان روی رایانه، ابتدا باید اتصال امن برنامهٔ همراه ویندوز ساخته شود.")
        command = ""
    }
}

#Preview {
    ContentView()
}
