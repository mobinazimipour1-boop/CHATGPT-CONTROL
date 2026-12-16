import SwiftUI

struct ContentView: View {
    @State private var message = ""
    @State private var messages: [String] = [
        "سلام! من جارویس هستم. چطور می‌توانم کمکت کنم؟"
    ]

    var body: some View {
        NavigationStack {
            ZStack {
                Color(red: 0.035, green: 0.055, blue: 0.10)
                    .ignoresSafeArea()

                VStack(spacing: 18) {
                    VStack(spacing: 8) {
                        Image(systemName: "sparkles")
                            .font(.system(size: 42, weight: .light))
                            .foregroundStyle(.cyan)
                        Text("JARVIS")
                            .font(.system(size: 30, weight: .bold, design: .rounded))
                            .tracking(4)
                            .foregroundStyle(.white)
                        Text("دستیار هوشمند موبایل")
                            .font(.subheadline)
                            .foregroundStyle(.white.opacity(0.65))
                    }
                    .padding(.top, 24)

                    HStack {
                        Label("آماده به کار", systemImage: "circle.fill")
                            .font(.caption.weight(.medium))
                            .foregroundStyle(.green)
                        Spacer()
                        Text("نسخه آزمایشی iOS")
                            .font(.caption)
                            .foregroundStyle(.white.opacity(0.5))
                    }
                    .padding()
                    .background(.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 14))

                    ScrollView {
                        VStack(alignment: .trailing, spacing: 12) {
                            ForEach(Array(messages.enumerated()), id: \.offset) { _, item in
                                Text(item)
                                    .foregroundStyle(.white)
                                    .frame(maxWidth: .infinity, alignment: .trailing)
                                    .padding(14)
                                    .background(.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 16))
                            }
                        }
                    }

                    HStack(spacing: 10) {
                        TextField("پیامت را بنویس…", text: $message, axis: .vertical)
                            .lineLimit(1...4)
                            .textFieldStyle(.plain)
                            .foregroundStyle(.white)
                            .padding(13)
                            .background(.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 14))

                        Button(action: sendMessage) {
                            Image(systemName: "arrow.up")
                                .font(.headline)
                                .foregroundStyle(.black)
                                .frame(width: 46, height: 46)
                                .background(.cyan, in: RoundedRectangle(cornerRadius: 14))
                        }
                        .disabled(message.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                    }

                    Text("برای قابلیت‌های گفت‌وگوی هوش مصنوعی، صدا و اتصال دستگاه باید سرویس‌ها و مجوزهای مربوطه جداگانه اضافه شوند.")
                        .font(.caption2)
                        .multilineTextAlignment(.center)
                        .foregroundStyle(.white.opacity(0.45))
                        .padding(.bottom, 8)
                }
                .padding(.horizontal, 18)
            }
            .toolbar(.hidden, for: .navigationBar)
            .environment(\.layoutDirection, .rightToLeft)
        }
        .preferredColorScheme(.dark)
    }

    private func sendMessage() {
        let text = message.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        messages.append(text)
        messages.append("پیامت دریافت شد. اتصال به موتور هوش مصنوعی در نسخه بعدی اضافه می‌شود.")
        message = ""
    }
}

#Preview {
    ContentView()
}
