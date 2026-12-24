# File: scripts/ps/software.ps1
# What it is for: Windows licence, TPM, Secure Boot, waiting updates, crashes in the last 30 days, driver problems and remote-access apps.
# Uses: scripts/ps/_common.ps1; WMI, the Windows Update service, the event log and the uninstall list in the registry.
# Used by: electron/collectors.cjs ("software") for licence.js, windows.js, updates.js, crashes.js, drivers.js and malware.js.

. "$PSScriptRoot\_common.ps1"                                     # load Safe and Out-Json

$lic = Safe { Get-CimInstance SoftwareLicensingProduct -Filter "ApplicationID='55c92734-d682-4d71-983e-d6ec3f16059f' AND PartialProductKey IS NOT NULL" | Select-Object -First 1 }   # the Windows licence (that ID means Windows itself)
$oa3 = Safe { (Get-CimInstance SoftwareLicensingService).OA3xOriginalProductKey }   # a key stored in the BIOS; we only keep yes or no
$tpm = Safe { Get-CimInstance -Namespace root\cimv2\security\microsofttpm -ClassName Win32_Tpm }   # the security chip Windows 11 needs
$sb  = Safe { Confirm-SecureBootUEFI }                           # true, false, or an error on old BIOS (then null)

$job = Start-Job { (New-Object -ComObject Microsoft.Update.Session).CreateUpdateSearcher().Search("IsInstalled=0 and IsHidden=0").Updates.Count }   # count waiting updates in the background
$pending = $(if (Wait-Job $job -Timeout 120) { Safe { Receive-Job $job } })   # wait at most 2 minutes; offline laptops can hang here
Remove-Job $job -Force                                            # tidy up the background job
$reboot = Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired'   # Windows waits for a restart

$since = (Get-Date).AddDays(-30)                                  # look back 30 days
$bsod  = @(Safe { Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 1001; StartTime = $since } -ErrorAction Stop } | Where-Object { $_.ProviderName -match 'WER|BugCheck' }).Count   # blue screens
$cut   = @(Safe { Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 41, 6008; StartTime = $since } -ErrorAction Stop }).Count   # sudden power losses and dirty shutdowns
$stab  = Safe { (Get-CimInstance Win32_ReliabilityStabilityMetrics | Sort-Object TimeGenerated -Descending | Select-Object -First 1).SystemStabilityIndex }   # Windows' own 1-10 stability score

$drivers = @(Safe { Get-CimInstance Win32_PnPEntity -Filter 'ConfigManagerErrorCode <> 0' } | Where-Object { $_ } | ForEach-Object {   # devices with a problem code
  @{ name = $_.Name; code = $_.ConfigManagerErrorCode; cls = $_.PNPClass }   # name, code (22 = turned off) and kind
})                                                                # end of the driver list

$keys = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'   # where installed apps are listed
$remote = @(Safe { Get-ItemProperty $keys -ErrorAction SilentlyContinue } | Where-Object { $_.DisplayName -match 'AnyDesk|TeamViewer|RustDesk|UltraViewer|Splashtop|LogMeIn|Chrome Remote Desktop|ScreenConnect|RemotePC|Ammyy' } | ForEach-Object { $_.DisplayName } | Sort-Object -Unique)   # remote-access apps someone could use to get back in

Out-Json @{                                                       # print the answer
  licence = @{ status = $lic.LicenseStatus; channel = $lic.ProductKeyChannel; biosKey = [bool]$oa3 }   # 1 = activated; never the key itself
  tpm = @{ present = [bool]$tpm; enabled = [bool]$tpm.IsEnabled_InitialValue; version = $(if ($tpm.SpecVersion) { ($tpm.SpecVersion -split ',')[0].Trim() }) }   # like 2.0
  secureBoot = $(if ($sb -is [bool]) { $sb })                     # null when the BIOS can't say
  updates = @{ pending = $pending; rebootRequired = $reboot }    # pending is null when the check timed out
  crashes = @{ bsod = $bsod; unexpected = $cut; stability = $(if ($stab) { [math]::Round($stab, 1) }) }   # last 30 days
  drivers = $drivers                                              # devices with problems
  remoteApps = $remote                                            # remote-access app names
}                                                                 # end of the answer
