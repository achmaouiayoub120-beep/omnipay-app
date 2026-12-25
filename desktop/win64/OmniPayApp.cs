using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("OmniPay Zero-Trust Desktop")]
[assembly: AssemblyDescription("Plateforme Bancaire Cloud-Native & DevSecOps (EST-SB 2026)")]
[assembly: AssemblyCompany("OmniPay Zero-Trust — EST-SB Promo 2026")]
[assembly: AssemblyProduct("OmniPay Zero-Trust")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace OmniPayDesktop
{
    static class Program
    {
        [STAThread]
        static void Main(string[] args)
        {
            if (args != null && args.Length > 0 && string.Equals(args[0], "--uninstall", StringComparison.OrdinalIgnoreCase))
            {
                RunUninstall();
                return;
            }

            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new LauncherForm());
        }

        static void RunUninstall()
        {
            DialogResult confirm = MessageBox.Show(
                "Voulez-vous vraiment désinstaller OmniPay Zero-Trust de cet ordinateur ?",
                "Désinstallation — OmniPay Zero-Trust",
                MessageBoxButtons.YesNo,
                MessageBoxIcon.Question);

            if (confirm != DialogResult.Yes) return;

            try
            {
                string desktopLink = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                    "OmniPay Zero-Trust.lnk");
                if (File.Exists(desktopLink)) File.Delete(desktopLink);

                string startMenuDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.StartMenu),
                    "Programs",
                    "OmniPay Zero-Trust");
                if (Directory.Exists(startMenuDir)) Directory.Delete(startMenuDir, true);

                Registry.CurrentUser.DeleteSubKeyTree(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\OmniPayZeroTrust", false);

                string installDir = AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\');
                ProcessStartInfo psi = new ProcessStartInfo();
                psi.FileName = "cmd.exe";
                psi.Arguments = string.Format("/c ping 127.0.0.1 -n 3 > nul & rmdir /s /q \"{0}\"", installDir);
                psi.WindowStyle = ProcessWindowStyle.Hidden;
                psi.CreateNoWindow = true;
                Process.Start(psi);

                MessageBox.Show(
                    "OmniPay Zero-Trust a été désinstallé avec succès.",
                    "Désinstallation terminée",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information);
            }
            catch (Exception ex)
            {
                MessageBox.Show("Erreur lors de la désinstallation : " + ex.Message, "Erreur", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }

    public class LauncherForm : Form
    {
        private HttpListener listener;
        private Thread serverThread;
        private volatile bool running = true;
        private string activeUrl;
        private bool isDockerLive;
        private Label lblStatus;
        private Label lblEndpoint;
        private readonly string distRoot;

        private static readonly Color BgObsidian = Color.FromArgb(11, 15, 23);
        private static readonly Color CardSlate = Color.FromArgb(17, 24, 39);
        private static readonly Color Gold = Color.FromArgb(212, 175, 55);
        private static readonly Color Emerald = Color.FromArgb(16, 185, 129);
        private static readonly Color TextLight = Color.FromArgb(248, 250, 252);
        private static readonly Color TextMuted = Color.FromArgb(148, 163, 184);

        public LauncherForm()
        {
            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            distRoot = Path.GetFullPath(Path.Combine(baseDir, "dist"));

            InitializeUi();
            StartOrAttachBackend();
        }

        private void InitializeUi()
        {
            this.Text = "OmniPay Zero-Trust — Desktop Control Center v1.0.0";
            this.Size = new Size(520, 340);
            this.MinimumSize = new Size(520, 340);
            this.MaximumSize = new Size(520, 340);
            this.FormBorderStyle = FormBorderStyle.FixedSingle;
            this.MaximizeBox = false;
            this.StartPosition = FormStartPosition.CenterScreen;
            this.BackColor = BgObsidian;
            this.ForeColor = TextLight;

            string icoPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "omnipay.ico");
            if (File.Exists(icoPath))
            {
                this.Icon = new Icon(icoPath);
            }

            Panel header = new Panel();
            header.Dock = DockStyle.Top;
            header.Height = 76;
            header.BackColor = CardSlate;
            this.Controls.Add(header);

            Label lblTitle = new Label();
            lblTitle.Text = "OMNIPAY ZERO-TRUST";
            lblTitle.Font = new Font("Segoe UI", 15F, FontStyle.Bold);
            lblTitle.ForeColor = Gold;
            lblTitle.Location = new Point(22, 14);
            lblTitle.AutoSize = true;
            header.Controls.Add(lblTitle);

            Label lblSub = new Label();
            lblSub.Text = "Application Desktop Windows 11 x64  •  Release v1.0.0 (EST-SB 2026)";
            lblSub.Font = new Font("Segoe UI", 9F, FontStyle.Regular);
            lblSub.ForeColor = TextMuted;
            lblSub.Location = new Point(24, 44);
            lblSub.AutoSize = true;
            header.Controls.Add(lblSub);

            Panel divider = new Panel();
            divider.Dock = DockStyle.Top;
            divider.Height = 2;
            divider.BackColor = Gold;
            this.Controls.Add(divider);
            divider.BringToFront();

            lblStatus = new Label();
            lblStatus.Text = "Initialisation de la plateforme bancaire...";
            lblStatus.Font = new Font("Segoe UI", 10.5F, FontStyle.Bold);
            lblStatus.ForeColor = Emerald;
            lblStatus.Location = new Point(24, 100);
            lblStatus.Size = new Size(460, 24);
            this.Controls.Add(lblStatus);

            lblEndpoint = new Label();
            lblEndpoint.Text = "";
            lblEndpoint.Font = new Font("Consolas", 9.5F, FontStyle.Regular);
            lblEndpoint.ForeColor = TextMuted;
            lblEndpoint.Location = new Point(24, 128);
            lblEndpoint.Size = new Size(460, 22);
            this.Controls.Add(lblEndpoint);

            Label lblDemo = new Label();
            lblDemo.Text = "Comptes Démo : alice (alice-demo-pass) • bob (bob-demo-pass) • admin / auditor (password)";
            lblDemo.Font = new Font("Segoe UI", 8.5F, FontStyle.Regular);
            lblDemo.ForeColor = TextMuted;
            lblDemo.Location = new Point(24, 160);
            lblDemo.Size = new Size(460, 36);
            this.Controls.Add(lblDemo);

            Button btnOpenApp = new Button();
            btnOpenApp.Text = "Ouvrir l'Application Bancaire";
            btnOpenApp.Font = new Font("Segoe UI", 10F, FontStyle.Bold);
            btnOpenApp.BackColor = Gold;
            btnOpenApp.ForeColor = BgObsidian;
            btnOpenApp.FlatStyle = FlatStyle.Flat;
            btnOpenApp.FlatAppearance.BorderSize = 0;
            btnOpenApp.Location = new Point(24, 212);
            btnOpenApp.Size = new Size(225, 42);
            btnOpenApp.Cursor = Cursors.Hand;
            btnOpenApp.Click += delegate { LaunchDesktopWindow(); };
            this.Controls.Add(btnOpenApp);

            Button btnBrowser = new Button();
            btnBrowser.Text = "Ouvrir dans le Navigateur";
            btnBrowser.Font = new Font("Segoe UI", 9.5F, FontStyle.Regular);
            btnBrowser.BackColor = CardSlate;
            btnBrowser.ForeColor = TextLight;
            btnBrowser.FlatStyle = FlatStyle.Flat;
            btnBrowser.FlatAppearance.BorderColor = Gold;
            btnBrowser.FlatAppearance.BorderSize = 1;
            btnBrowser.Location = new Point(262, 212);
            btnBrowser.Size = new Size(220, 42);
            btnBrowser.Cursor = Cursors.Hand;
            btnBrowser.Click += delegate { LaunchBrowser(); };
            this.Controls.Add(btnBrowser);

            Button btnQuit = new Button();
            btnQuit.Text = "Fermer le serveur local et quitter";
            btnQuit.Font = new Font("Segoe UI", 8.5F, FontStyle.Regular);
            btnQuit.BackColor = BgObsidian;
            btnQuit.ForeColor = TextMuted;
            btnQuit.FlatStyle = FlatStyle.Flat;
            btnQuit.FlatAppearance.BorderColor = Color.FromArgb(51, 65, 85);
            btnQuit.Location = new Point(24, 266);
            btnQuit.Size = new Size(458, 28);
            btnQuit.Cursor = Cursors.Hand;
            btnQuit.Click += delegate { this.Close(); };
            this.Controls.Add(btnQuit);
        }

        private void StartOrAttachBackend()
        {
            if (IsOmniPayLive("http://localhost:8090"))
            {
                isDockerLive = true;
                activeUrl = "http://localhost:8090";
            }
            else if (IsOmniPayLive("http://localhost:8080"))
            {
                isDockerLive = true;
                activeUrl = "http://localhost:8080";
            }
            else
            {
                isDockerLive = false;
                int port = FindFreePort();
                activeUrl = string.Format("http://127.0.0.1:{0}", port);
                StartEmbeddedServer(port);
            }

            if (isDockerLive)
            {
                lblStatus.Text = "● Connecté à la Stack Docker Microservices Live";
                lblStatus.ForeColor = Emerald;
            }
            else
            {
                lblStatus.Text = "● Mode Desktop Autonome Actif (Zéro prérequis Docker)";
                lblStatus.ForeColor = Gold;
            }
            lblEndpoint.Text = "Point d'accès local sécurisé : " + activeUrl;

            this.Shown += delegate { LaunchDesktopWindow(); };
        }

        private static bool IsOmniPayLive(string baseUrl)
        {
            string healthBody = FetchLocalResponse(baseUrl + "/health");
            if (string.IsNullOrEmpty(healthBody) ||
                healthBody.IndexOf("\"UP\"", StringComparison.OrdinalIgnoreCase) < 0)
            {
                return false;
            }

            string rootBody = FetchLocalResponse(baseUrl + "/");
            if (string.IsNullOrEmpty(rootBody))
            {
                return false;
            }

            return rootBody.IndexOf("OmniPay Zero-Trust", StringComparison.OrdinalIgnoreCase) >= 0;
        }

        private static string FetchLocalResponse(string url)
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                req.Timeout = 700;
                req.Method = "GET";
                req.AllowAutoRedirect = false;
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    if (resp.StatusCode != HttpStatusCode.OK)
                    {
                        return null;
                    }
                    if (!string.IsNullOrEmpty(resp.Headers["X-Jenkins"]))
                    {
                        return null;
                    }
                    using (Stream stream = resp.GetResponseStream())
                    {
                        if (stream == null) return null;
                        using (StreamReader reader = new StreamReader(stream, Encoding.UTF8))
                        {
                            return reader.ReadToEnd();
                        }
                    }
                }
            }
            catch
            {
                return null;
            }
        }

        private static int FindFreePort()
        {
            TcpListener tl = new TcpListener(IPAddress.Loopback, 0);
            tl.Start();
            int port = ((IPEndPoint)tl.LocalEndpoint).Port;
            tl.Stop();
            return port;
        }

        private void StartEmbeddedServer(int port)
        {
            listener = new HttpListener();
            listener.Prefixes.Add(string.Format("http://127.0.0.1:{0}/", port));
            listener.Start();

            serverThread = new Thread(delegate()
            {
                while (running)
                {
                    try
                    {
                        HttpListenerContext ctx = listener.GetContext();
                        ThreadPool.QueueUserWorkItem(ServeRequest, ctx);
                    }
                    catch
                    {
                        if (!running) break;
                    }
                }
            });
            serverThread.IsBackground = true;
            serverThread.Start();
        }

        private void ServeRequest(object state)
        {
            HttpListenerContext ctx = (HttpListenerContext)state;
            try
            {
                string rawPath = ctx.Request.Url.AbsolutePath;
                if (string.IsNullOrEmpty(rawPath) || rawPath == "/")
                {
                    rawPath = "/index.html";
                }

                string rel = Uri.UnescapeDataString(rawPath).TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                string candidate = Path.GetFullPath(Path.Combine(distRoot, rel));

                if (!candidate.StartsWith(distRoot, StringComparison.OrdinalIgnoreCase) || !File.Exists(candidate))
                {
                    candidate = Path.Combine(distRoot, "index.html");
                }

                byte[] bytes = File.ReadAllBytes(candidate);
                ctx.Response.ContentType = GetMimeType(Path.GetExtension(candidate));
                ctx.Response.Headers.Add("X-Content-Type-Options", "nosniff");
                ctx.Response.Headers.Add("X-Frame-Options", "DENY");
                ctx.Response.ContentLength64 = bytes.Length;
                ctx.Response.OutputStream.Write(bytes, 0, bytes.Length);
            }
            catch
            {
                try { ctx.Response.StatusCode = 500; } catch { }
            }
            finally
            {
                try { ctx.Response.OutputStream.Close(); } catch { }
            }
        }

        private static string GetMimeType(string ext)
        {
            switch ((ext ?? "").ToLowerInvariant())
            {
                case ".html": return "text/html; charset=utf-8";
                case ".js": return "application/javascript; charset=utf-8";
                case ".css": return "text/css; charset=utf-8";
                case ".json": return "application/json; charset=utf-8";
                case ".svg": return "image/svg+xml";
                case ".png": return "image/png";
                case ".jpg":
                case ".jpeg": return "image/jpeg";
                case ".ico": return "image/x-icon";
                case ".woff": return "font/woff";
                case ".woff2": return "font/woff2";
                case ".ttf": return "font/ttf";
                default: return "application/octet-stream";
            }
        }

        private void LaunchDesktopWindow()
        {
            try
            {
                string edgePath = FindEdgeExecutable();
                if (!string.IsNullOrEmpty(edgePath))
                {
                    string profileDir = Path.Combine(
                        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                        "OmniPayZeroTrust", "WebProfile");
                    Directory.CreateDirectory(profileDir);

                    ProcessStartInfo psi = new ProcessStartInfo();
                    psi.FileName = edgePath;
                    psi.Arguments = string.Format(
                        "--app=\"{0}\" --user-data-dir=\"{1}\" --window-size=1360,860 --disable-features=msEdgeSidebarV2",
                        activeUrl, profileDir);
                    Process.Start(psi);
                    return;
                }
            }
            catch { }

            LaunchBrowser();
        }

        private void LaunchBrowser()
        {
            try
            {
                Process.Start(activeUrl);
            }
            catch (Exception ex)
            {
                MessageBox.Show("Impossible d'ouvrir le navigateur : " + ex.Message, "Erreur", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private static string FindEdgeExecutable()
        {
            string[] candidates = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe")
            };
            foreach (string c in candidates)
            {
                if (File.Exists(c)) return c;
            }
            return null;
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            running = false;
            try
            {
                if (listener != null && listener.IsListening)
                {
                    listener.Stop();
                    listener.Close();
                }
            }
            catch { }
            base.OnFormClosing(e);
        }
    }
}
