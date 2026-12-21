import tkinter as tk
from tkinter import filedialog, messagebox
from pathlib import Path
import webbrowser

APP_TITLE = "CHATGPT-CONTROL Desktop"
DATA_DIR = Path.home() / "CHATGPT-CONTROL"
DATA_DIR.mkdir(exist_ok=True)
NOTES_FILE = DATA_DIR / "notes.txt"

class ControlApp:
    def __init__(self, root):
        self.root = root
        self.root.title(APP_TITLE)
        self.root.geometry("900x620")
        self.root.minsize(720, 500)
        self.herobrine = False
        self.folder = None
        self.apply_theme()

        self.header = tk.Label(root, text="CHATGPT-CONTROL", font=("Segoe UI", 22, "bold"))
        self.header.pack(pady=(18, 2))
        self.subtitle = tk.Label(root, text="Windows desktop starter • Local-first controls")
        self.subtitle.pack(pady=(0, 14))

        self.mode_button = tk.Button(root, text="👁  HEROBRINE MODE: OFF", command=self.toggle_herobrine,
                                     font=("Segoe UI", 11, "bold"), padx=12, pady=8)
        self.mode_button.pack(pady=5)

        self.status = tk.Label(root, text="Status: Ready • Nothing runs in the background", anchor="w")
        self.status.pack(fill="x", padx=22, pady=(12, 8))

        row = tk.Frame(root)
        row.pack(fill="x", padx=22, pady=8)
        tk.Button(row, text="Open website", command=self.open_browser, width=18).pack(side="left", padx=5)
        tk.Button(row, text="Choose folder", command=self.choose_folder, width=18).pack(side="left", padx=5)
        tk.Button(row, text="Refresh file list", command=self.refresh_files, width=18).pack(side="left", padx=5)

        url_row = tk.Frame(root)
        url_row.pack(fill="x", padx=27, pady=(4, 8))
        tk.Label(url_row, text="Website address:").pack(side="left", padx=(0, 8))
        self.url_entry = tk.Entry(url_row, font=("Segoe UI", 10))
        self.url_entry.pack(side="left", fill="x", expand=True, padx=4)
        self.url_entry.insert(0, "https://example.com")
        self.url_entry.bind("<Return>", lambda _event: self.open_browser())

        self.folder_label = tk.Label(root, text="Folder: not selected", anchor="w")
        self.folder_label.pack(fill="x", padx=28, pady=(5, 2))
        self.file_list = tk.Listbox(root, height=10, font=("Consolas", 10))
        self.file_list.pack(fill="both", expand=True, padx=28, pady=5)

        tk.Label(root, text="Local notes (saved only on this computer)", anchor="w",
                 font=("Segoe UI", 10, "bold")).pack(fill="x", padx=28, pady=(12, 3))
        self.notes = tk.Text(root, height=5, wrap="word", font=("Segoe UI", 10))
        self.notes.pack(fill="x", padx=28, pady=3)
        self.load_notes()

        bottom = tk.Frame(root)
        bottom.pack(fill="x", padx=22, pady=12)
        tk.Button(bottom, text="Save notes", command=self.save_notes, width=16).pack(side="left", padx=5)
        tk.Button(bottom, text="About / safety", command=self.about, width=16).pack(side="left", padx=5)
        tk.Label(bottom, text="v0.1 • Local prototype").pack(side="right", padx=8)

    def apply_theme(self):
        bg = "#10141c" if not self.herobrine else "#090909"
        fg = "#e8edf5" if not self.herobrine else "#e8e8e8"
        panel = "#1b2431" if not self.herobrine else "#181010"
        accent = "#a32929" if self.herobrine else "#245b8f"
        self.root.configure(bg=bg)
        self.bg, self.fg, self.panel, self.accent = bg, fg, panel, accent
        for widget in self.root.winfo_children():
            self.style_widget(widget)

    def style_widget(self, widget):
        try:
            if isinstance(widget, tk.Button):
                widget.configure(bg=self.accent, fg="white", activebackground="#555555",
                                 activeforeground="white", relief="flat", cursor="hand2")
            elif isinstance(widget, tk.Listbox):
                widget.configure(bg=self.panel, fg=self.fg, selectbackground=self.accent,
                                 highlightthickness=0)
            elif isinstance(widget, tk.Text):
                widget.configure(bg=self.panel, fg=self.fg, insertbackground=self.fg,
                                 highlightthickness=1, highlightbackground="#39485c")
            elif isinstance(widget, tk.Label):
                widget.configure(bg=self.bg, fg=self.fg)
            elif isinstance(widget, tk.Frame):
                widget.configure(bg=self.bg)
        except tk.TclError:
            pass
        for child in widget.winfo_children():
            self.style_widget(child)

    def toggle_herobrine(self):
        self.herobrine = not self.herobrine
        self.mode_button.configure(text=f"👁  HEROBRINE MODE: {'ON' if self.herobrine else 'OFF'}")
        self.apply_theme()
        self.status.configure(text="Status: Herobrine atmosphere enabled" if self.herobrine
                              else "Status: Ready • Nothing runs in the background")

    def open_browser(self):
        address = self.url_entry.get().strip()
        if not address:
            messagebox.showwarning("Website address", "Enter a website address first.")
            return
        if "://" not in address:
            address = "https://" + address
        from urllib.parse import urlparse
        parsed = urlparse(address)
        if parsed.scheme not in ("http", "https") or not parsed.netloc or " " in address:
            messagebox.showerror("Invalid address", "Enter a valid website address beginning with http:// or https://")
            return
        webbrowser.open(address)
        self.status.configure(text=f"Status: Opened {address} in your default browser")

    def choose_folder(self):
        selected = filedialog.askdirectory(title="Choose a folder to list")
        if selected:
            self.folder = Path(selected)
            self.folder_label.configure(text=f"Folder: {self.folder}")
            self.refresh_files()

    def refresh_files(self):
        self.file_list.delete(0, tk.END)
        if not self.folder or not self.folder.exists():
            messagebox.showinfo("Choose a folder", "Choose a folder first.")
            return
        try:
            items = sorted(self.folder.iterdir(), key=lambda p: (p.is_file(), p.name.lower()))
            for item in items[:500]:
                self.file_list.insert(tk.END, ("[DIR] " if item.is_dir() else "[FILE] ") + item.name)
            self.status.configure(text=f"Status: Listed {min(len(items), 500)} items • File contents were not opened")
        except OSError as exc:
            messagebox.showerror("Folder error", str(exc))

    def load_notes(self):
        try:
            if NOTES_FILE.exists():
                self.notes.insert("1.0", NOTES_FILE.read_text(encoding="utf-8"))
        except OSError:
            pass

    def save_notes(self):
        try:
            NOTES_FILE.write_text(self.notes.get("1.0", "end-1c"), encoding="utf-8")
            self.status.configure(text=f"Status: Notes saved locally to {NOTES_FILE}")
            messagebox.showinfo("Saved", "Your notes were saved on this computer.")
        except OSError as exc:
            messagebox.showerror("Save error", str(exc))

    def about(self):
        messagebox.showinfo("About / safety",
            "Local starter app only. It does not connect to Cloudflare, control another device, "
            "read file contents, run system commands, or start automatically. Folder listing "
            "happens only after you choose a folder. Herobrine Mode changes the theme only.")

if __name__ == "__main__":
    root = tk.Tk()
    app = ControlApp(root)
    root.mainloop()
