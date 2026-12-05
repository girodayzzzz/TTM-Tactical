using System.Diagnostics;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class Program {
    [STAThread] static void Main() {
        ApplicationConfiguration.Initialize();
        Application.Run(new WargridWindow());
    }
}
internal sealed class WargridWindow : Form {
    private const string Home = "https://girodayzzzz.github.io/TTM-Tactical/";
    private readonly WebView2 web = new() { Dock = DockStyle.Fill };
    private bool fullscreen;
    public WargridWindow() {
        Text = "WARGRID — Cyber Edition";
        BackColor = Color.FromArgb(5,9,13);
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        Controls.Add(web);
        Shown += async (_,_) => await StartAsync();
        SetFullscreen(true);
    }
    private static bool Trusted(Uri u) => u.Scheme == Uri.UriSchemeHttps &&
        u.Host == "girodayzzzz.github.io" && u.IsDefaultPort && u.UserInfo.Length == 0 &&
        u.AbsolutePath.StartsWith("/TTM-Tactical/", StringComparison.Ordinal);
    private static void External(string raw) {
        if (Uri.TryCreate(raw, UriKind.Absolute, out var u) && u.Scheme == Uri.UriSchemeHttps && u.UserInfo.Length == 0)
            try { Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true }); } catch { }
    }
    private async Task StartAsync() {
        try {
            var folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"WARGRID","WebView");
            var env = await CoreWebView2Environment.CreateAsync(null,folder);
            await web.EnsureCoreWebView2Async(env);
            var core=web.CoreWebView2;
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.Settings.IsStatusBarEnabled=false;
            core.Settings.AreHostObjectsAllowed=false;
            core.PermissionRequested += (_,e) => e.State=CoreWebView2PermissionState.Deny;
            core.NavigationStarting += (_,e) => {
                if (!Uri.TryCreate(e.Uri,UriKind.Absolute,out var u) || !Trusted(u)) { e.Cancel=true; if(e.IsUserInitiated) External(e.Uri); }
            };
            core.NewWindowRequested += (_,e) => { e.Handled=true; if(e.IsUserInitiated) External(e.Uri); };
            web.AcceleratorKeyPressed += (_,e) => {
                if (e.KeyEventKind != CoreWebView2KeyEventKind.KeyDown && e.KeyEventKind != CoreWebView2KeyEventKind.SystemKeyDown) return;
                if (e.VirtualKey == 122 || (e.VirtualKey == 27 && fullscreen)) {
                    e.Handled=true; var toggle=e.VirtualKey==122; BeginInvoke((Action)(() => SetFullscreen(toggle ? !fullscreen : false)));
                }
            };
            core.Navigate(Home);
        } catch(Exception) {
            MessageBox.Show("WARGRID could not initialize. Install or repair Microsoft Edge WebView2 Runtime, then reopen WARGRID.","WARGRID",MessageBoxButtons.OK,MessageBoxIcon.Warning);
            Close();
        }
    }
    private void SetFullscreen(bool value) {
        fullscreen=value;
        WindowState=FormWindowState.Normal;
        FormBorderStyle=value?FormBorderStyle.None:FormBorderStyle.Sizable;
        WindowState=FormWindowState.Maximized;
    }
    protected override bool ProcessCmdKey(ref Message msg, Keys keyData) {
        if(keyData==Keys.F11){SetFullscreen(!fullscreen);return true;}
        if(keyData==Keys.Escape && fullscreen){SetFullscreen(false);return true;}
        return base.ProcessCmdKey(ref msg,keyData);
    }
}
