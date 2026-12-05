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
        Text = "WARGRID — Hybrid Edition";
        BackColor = Color.FromArgb(8,13,13);
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        Controls.Add(web);
        var bar=new FlowLayoutPanel { Dock=DockStyle.Top, Height=34, BackColor=Color.FromArgb(8,13,13), FlowDirection=FlowDirection.RightToLeft };
        var close=new Button { Text="Exit", AutoSize=true, ForeColor=Color.FromArgb(213,230,216), BackColor=Color.FromArgb(23,35,32), FlatStyle=FlatStyle.Flat };
        var toggle=new Button { Text="Fullscreen / window", AutoSize=true, ForeColor=Color.FromArgb(213,230,216), BackColor=Color.FromArgb(23,35,32), FlatStyle=FlatStyle.Flat };
        var reload=new Button { Text="Reload", AutoSize=true, ForeColor=Color.FromArgb(213,230,216), BackColor=Color.FromArgb(23,35,32), FlatStyle=FlatStyle.Flat };
        close.Click+=(_,_)=>Close();
        toggle.Click+=(_,_)=>SetFullscreen(!fullscreen);
        reload.Click+=(_,_)=>web.CoreWebView2?.Reload();
        bar.Controls.AddRange(new Control[]{close,toggle,reload});
        Controls.Add(bar);
        web.KeyDown+=(_,e)=>{if(e.KeyCode==Keys.F11){SetFullscreen(!fullscreen);e.Handled=true;}else if(e.KeyCode==Keys.Escape&&fullscreen){SetFullscreen(false);e.Handled=true;}};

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
            var version=typeof(Program).Assembly.GetName().Version;
            core.Settings.UserAgent += " WARGRIDNative/Windows/"+version?.ToString(3);
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.Settings.IsStatusBarEnabled=false;
            core.Settings.AreHostObjectsAllowed=false;
            core.PermissionRequested += (_,e) => e.State=CoreWebView2PermissionState.Deny;
            core.NavigationStarting += (_,e) => {
                if (!Uri.TryCreate(e.Uri,UriKind.Absolute,out var u) || !Trusted(u)) { e.Cancel=true; if(e.IsUserInitiated) External(e.Uri); }
            };
            core.NewWindowRequested += (_,e) => { e.Handled=true; if(e.IsUserInitiated) External(e.Uri); };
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
