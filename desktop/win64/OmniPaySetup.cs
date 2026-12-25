using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("OmniPay Zero-Trust Setup (Windows 11 x64)")]
[assembly: AssemblyDescription("Installateur Officiel de la Plateforme OmniPay Zero-Trust v1.0.0")]
[assembly: AssemblyCompany("OmniPay Zero-Trust — EST-SB Promo 2026")]
[assembly: AssemblyProduct("OmniPay Zero-Trust Installer")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace OmniPaySetup
{
    static class Program
    {
        [STAThread]
        static int Main(string[] args)
        {
            bool silent = false;
            if (args != null)
            {
                foreach (string a in args)
                {
                    if (string.Equals(a, "--silent", StringComparison.OrdinalIgnoreCase) ||
                        string.Equals(a, "/S", StringComparison.OrdinalIgnoreCase))
                    {
                        silent = true;
                    }
                }
            }

            if (!Environment.Is64BitOperatingSystem)
            {
                if (!silent)
                {
                    MessageBox.Show(
                        "Ce logiciel nécessite Windows 10/11 64-bit (x64).",
                        "Architecture incompatible",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error);
                }
                return 1;
            }

            if (silent)
            {
                InstallerCore.Install(GetDefaultInstallDir(), true, true);
                return 0;
            }

            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new SetupForm());
            return 0;
        }

        public static string GetDefaultInstallDir()
        {
            return Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Programs",
                "OmniPay Zero-Trust");
        }
    }

    static class InstallerCore
    {
        public static void Install(string installDir, bool createDesktopShortcut, bool createStartMenuShortcut)
        {
            if (Directory.Exists(installDir))
            {
                // Keep folder clean before extraction
                string distDir = Path.Combine(installDir, "dist");
                if (Directory.Exists(distDir)) Directory.Delete(distDir, true);
            }
            Directory.CreateDirectory(installDir);

            string tempZip = Path.Combine(Path.GetTempPath(), "omnipay_payload_" + Guid.NewGuid().ToString("N") + ".zip");
            try
            {
                Assembly asm = Assembly.GetExecutingAssembly();
                using (Stream res = asm.GetManifestResourceStream("payload.zip"))
                {
                    if (res == null)
                    {
                        throw new InvalidOperationException("Ressource payload.zip introuvable dans l'installateur.");
                    }
                    using (FileStream fs = new FileStream(tempZip, FileMode.Create, FileAccess.Write))
                    {
                        res.CopyTo(fs);
                    }
                }

                using (ZipArchive archive = ZipFile.OpenRead(tempZip))
                {
                    foreach (ZipArchiveEntry entry in archive.Entries)
                    {
                        string destinationPath = Path.GetFullPath(Path.Combine(installDir, entry.FullName));
                        if (!destinationPath.StartsWith(Path.GetFullPath(installDir), StringComparison.OrdinalIgnoreCase))
                        {
                            continue;
                        }
                        if (string.IsNullOrEmpty(entry.Name))
                        {
                            Directory.CreateDirectory(destinationPath);
                        }
                        else
                        {
                            Directory.CreateDirectory(Path.GetDirectoryName(destinationPath));
                            entry.ExtractToFile(destinationPath, true);
                        }
                    }
                }
            }
            finally
            {
                if (File.Exists(tempZip)) File.Delete(tempZip);
            }

            string exePath = Path.Combine(installDir, "OmniPay-Zero-Trust.exe");
            string icoPath = Path.Combine(installDir, "omnipay.ico");

            if (createDesktopShortcut)
            {
                string desktopLnk = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                    "OmniPay Zero-Trust.lnk");
                CreateShortcut(desktopLnk, exePath, "", installDir, icoPath, "Lancer OmniPay Zero-Trust Desktop");
            }

            if (createStartMenuShortcut)
            {
                string startDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.StartMenu),
                    "Programs",
                    "OmniPay Zero-Trust");
                Directory.CreateDirectory(startDir);
                CreateShortcut(
                    Path.Combine(startDir, "OmniPay Zero-Trust.lnk"),
                    exePath, "", installDir, icoPath, "Lancer OmniPay Zero-Trust Desktop");
                CreateShortcut(
                    Path.Combine(startDir, "Désinstaller OmniPay Zero-Trust.lnk"),
                    exePath, "--uninstall", installDir, icoPath, "Désinstaller OmniPay Zero-Trust");
            }

            RegisterUninstallEntry(installDir, exePath, icoPath);
        }

        private static void CreateShortcut(
            string shortcutPath, string targetPath, string arguments, string workingDir, string iconPath, string description)
        {
            Type shellType = Type.GetTypeFromProgID("WScript.Shell");
            if (shellType == null) return;
            dynamic shell = Activator.CreateInstance(shellType);
            dynamic shortcut = shell.CreateShortcut(shortcutPath);
            shortcut.TargetPath = targetPath;
            shortcut.Arguments = arguments;
            shortcut.WorkingDirectory = workingDir;
            shortcut.IconLocation = iconPath;
            shortcut.Description = description;
            shortcut.Save();
        }

        private static void RegisterUninstallEntry(string installDir, string exePath, string icoPath)
        {
            using (RegistryKey key = Registry.CurrentUser.CreateSubKey(
                @"Software\Microsoft\Windows\CurrentVersion\Uninstall\OmniPayZeroTrust"))
            {
                if (key == null) return;
                key.SetValue("DisplayName", "OmniPay Zero-Trust (Windows 11 x64)");
                key.SetValue("DisplayVersion", "1.0.0");
                key.SetValue("Publisher", "OmniPay Zero-Trust — EST-SB Promo 2026");
                key.SetValue("DisplayIcon", icoPath);
                key.SetValue("InstallLocation", installDir);
                key.SetValue("UninstallString", string.Format("\"{0}\" --uninstall", exePath));
                key.SetValue("NoModify", 1, RegistryValueKind.DWord);
                key.SetValue("NoRepair", 1, RegistryValueKind.DWord);
            }
        }
    }

    public class SetupForm : Form
    {
        private TextBox txtPath;
        private CheckBox chkDesktop;
        private CheckBox chkStartMenu;
        private CheckBox chkLaunch;
        private ProgressBar progress;
        private Label lblStatus;
        private Button btnInstall;

        private static readonly Color BgObsidian = Color.FromArgb(11, 15, 23);
        private static readonly Color CardSlate = Color.FromArgb(17, 24, 39);
        private static readonly Color Gold = Color.FromArgb(212, 175, 55);
        private static readonly Color Emerald = Color.FromArgb(16, 185, 129);
        private static readonly Color TextLight = Color.FromArgb(248, 250, 252);
        private static readonly Color TextMuted = Color.FromArgb(148, 163, 184);

        public SetupForm()
        {
            this.Text = "Installation — OmniPay Zero-Trust v1.0.0 (Windows 11 x64)";
            this.Size = new Size(560, 400);
            this.FormBorderStyle = FormBorderStyle.FixedSingle;
            this.MaximizeBox = false;
            this.StartPosition = FormStartPosition.CenterScreen;
            this.BackColor = BgObsidian;
            this.ForeColor = TextLight;

            Panel header = new Panel();
            header.Dock = DockStyle.Top;
            header.Height = 82;
            header.BackColor = CardSlate;
            this.Controls.Add(header);

            Label lblTitle = new Label();
            lblTitle.Text = "OMNIPAY ZERO-TRUST — SETUP";
            lblTitle.Font = new Font("Segoe UI", 16F, FontStyle.Bold);
            lblTitle.ForeColor = Gold;
            lblTitle.Location = new Point(24, 16);
            lblTitle.AutoSize = true;
            header.Controls.Add(lblTitle);

            Label lblSub = new Label();
            lblSub.Text = "Installation Native Windows 11 x64  •  Version Finale v1.0.0";
            lblSub.Font = new Font("Segoe UI", 9.5F, FontStyle.Regular);
            lblSub.ForeColor = TextMuted;
            lblSub.Location = new Point(26, 48);
            lblSub.AutoSize = true;
            header.Controls.Add(lblSub);

            Panel divider = new Panel();
            divider.Dock = DockStyle.Top;
            divider.Height = 2;
            divider.BackColor = Gold;
            this.Controls.Add(divider);
            divider.BringToFront();

            Label lblDir = new Label();
            lblDir.Text = "Dossier d'installation (sans privilèges administrateur requis) :";
            lblDir.Font = new Font("Segoe UI", 9.5F, FontStyle.Bold);
            lblDir.Location = new Point(24, 104);
            lblDir.AutoSize = true;
            this.Controls.Add(lblDir);

            txtPath = new TextBox();
            txtPath.Text = Program.GetDefaultInstallDir();
            txtPath.Font = new Font("Consolas", 9.5F);
            txtPath.BackColor = CardSlate;
            txtPath.ForeColor = TextLight;
            txtPath.BorderStyle = BorderStyle.FixedSingle;
            txtPath.Location = new Point(24, 130);
            txtPath.Size = new Size(495, 26);
            this.Controls.Add(txtPath);

            chkDesktop = new CheckBox();
            chkDesktop.Text = "Créer un raccourci sur le Bureau Windows 11";
            chkDesktop.Checked = true;
            chkDesktop.Font = new Font("Segoe UI", 9.5F);
            chkDesktop.Location = new Point(24, 174);
            chkDesktop.AutoSize = true;
            this.Controls.Add(chkDesktop);

            chkStartMenu = new CheckBox();
            chkStartMenu.Text = "Ajouter au Menu Démarrer & Applications installées";
            chkStartMenu.Checked = true;
            chkStartMenu.Font = new Font("Segoe UI", 9.5F);
            chkStartMenu.Location = new Point(24, 202);
            chkStartMenu.AutoSize = true;
            this.Controls.Add(chkStartMenu);

            chkLaunch = new CheckBox();
            chkLaunch.Text = "Lancer OmniPay Zero-Trust immédiatement après installation";
            chkLaunch.Checked = true;
            chkLaunch.Font = new Font("Segoe UI", 9.5F);
            chkLaunch.Location = new Point(24, 230);
            chkLaunch.AutoSize = true;
            this.Controls.Add(chkLaunch);

            progress = new ProgressBar();
            progress.Location = new Point(24, 270);
            progress.Size = new Size(495, 16);
            progress.Minimum = 0;
            progress.Maximum = 100;
            this.Controls.Add(progress);

            lblStatus = new Label();
            lblStatus.Text = "Prêt pour l'installation de l'application Desktop x64.";
            lblStatus.Font = new Font("Segoe UI", 9F);
            lblStatus.ForeColor = TextMuted;
            lblStatus.Location = new Point(24, 294);
            lblStatus.Size = new Size(495, 20);
            this.Controls.Add(lblStatus);

            btnInstall = new Button();
            btnInstall.Text = "Installer OmniPay Zero-Trust (x64)";
            btnInstall.Font = new Font("Segoe UI", 10.5F, FontStyle.Bold);
            btnInstall.BackColor = Gold;
            btnInstall.ForeColor = BgObsidian;
            btnInstall.FlatStyle = FlatStyle.Flat;
            btnInstall.FlatAppearance.BorderSize = 0;
            btnInstall.Location = new Point(24, 322);
            btnInstall.Size = new Size(340, 38);
            btnInstall.Cursor = Cursors.Hand;
            btnInstall.Click += OnInstallClick;
            this.Controls.Add(btnInstall);

            Button btnCancel = new Button();
            btnCancel.Text = "Fermer";
            btnCancel.Font = new Font("Segoe UI", 9.5F);
            btnCancel.BackColor = CardSlate;
            btnCancel.ForeColor = TextLight;
            btnCancel.FlatStyle = FlatStyle.Flat;
            btnCancel.FlatAppearance.BorderColor = Color.FromArgb(51, 65, 85);
            btnCancel.Location = new Point(376, 322);
            btnCancel.Size = new Size(143, 38);
            btnCancel.Cursor = Cursors.Hand;
            btnCancel.Click += delegate { this.Close(); };
            this.Controls.Add(btnCancel);
        }

        private void OnInstallClick(object sender, EventArgs e)
        {
            btnInstall.Enabled = false;
            lblStatus.Text = "Extraction des fichiers et création des raccourcis...";
            lblStatus.ForeColor = Gold;
            progress.Value = 35;
            Application.DoEvents();

            try
            {
                string targetDir = txtPath.Text.Trim();
                InstallerCore.Install(targetDir, chkDesktop.Checked, chkStartMenu.Checked);
                progress.Value = 100;
                lblStatus.Text = "✔ Installation réussie !";
                lblStatus.ForeColor = Emerald;

                if (chkLaunch.Checked)
                {
                    ProcessStartInfo psi = new ProcessStartInfo();
                    psi.FileName = Path.Combine(targetDir, "OmniPay-Zero-Trust.exe");
                    psi.WorkingDirectory = targetDir;
                    Process.Start(psi);
                }
                else
                {
                    MessageBox.Show(
                        "OmniPay Zero-Trust est installé avec succès dans :\n" + targetDir,
                        "Installation terminée",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Information);
                }
                this.Close();
            }
            catch (Exception ex)
            {
                progress.Value = 0;
                lblStatus.Text = "Erreur : " + ex.Message;
                lblStatus.ForeColor = Color.FromArgb(239, 68, 68);
                btnInstall.Enabled = true;
            }
        }
    }
}
