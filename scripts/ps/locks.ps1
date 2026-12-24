# File: scripts/ps/locks.ps1
# What it is for: company or school lock, anti-theft agents, BitLocker, Microsoft accounts and Find My Device.
#   It counts accounts but never reads their names or emails.
# Uses: scripts/ps/_common.ps1; dsregcmd, the registry, services and BitLocker tools.
# Used by: electron/collectors.cjs ("locks") for companyLock.js, antiTheft.js, bitlocker.js and accounts.js.

. "$PSScriptRoot\_common.ps1"                                     # load Safe and Out-Json

$ds = Safe { dsregcmd /status | Out-String }                      # Windows' own report of company joins
function Joined($Name) { [bool]($ds -match "$Name\s*:\s*YES") }   # reads one YES/NO line from that report

$mdm = @(Safe { Get-ChildItem 'HKLM:\SOFTWARE\Microsoft\Enrollments' -ErrorAction Stop } | ForEach-Object { Safe { (Get-ItemProperty $_.PSPath).ProviderID } } | Where-Object { $_ } | Sort-Object -Unique)   # device management (like Intune) the laptop is enrolled in

$svc  = { param($n) [bool](Safe { (Get-Service $n -ErrorAction Stop).Status -eq 'Running' }) }   # is a service running
$amt  = [bool](Safe { Get-CimInstance Win32_PnPEntity | Where-Object { $_.Name -match 'Management Engine Interface|AMT|Active Management' } | Select-Object -First 1 })   # Intel remote management hardware

$bl = Safe { Get-BitLockerVolume -MountPoint 'C:' -ErrorAction Stop }   # BitLocker on C: (needs admin)
$blOn = $(if ($bl) { $bl.ProtectionStatus -eq 'On' } else { $o = Safe { manage-bde -status C: | Out-String }; if ($o) { $o -match 'Protection On' } })   # fallback for Home editions

$ms = @(Safe { Get-ChildItem 'HKLM:\SOFTWARE\Microsoft\IdentityStore\LogonCache' -Recurse -ErrorAction Stop } | Where-Object { $_.PSChildName -eq 'Name2Sid' }).Count   # shortcut: rough sign that Microsoft accounts signed in; count only, never names
$fmd = Safe { (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Settings\FindMyDevice' -ErrorAction Stop).LocationSyncEnabled }   # 1 when Find My Device is on

Out-Json @{                                                       # print the answer
  join = @{ azureAd = Joined 'AzureAdJoined'; domain = Joined 'DomainJoined'; enterprise = Joined 'EnterpriseJoined'; workplace = Joined 'WorkplaceJoined' }   # company joins
  mdm = $mdm                                                      # management providers
  antiTheft = @{ rpcnet = & $svc 'rpcnet'; rpcnetp = & $svc 'rpcnetp' }   # Absolute / Computrace agents
  amt = $amt                                                      # Intel AMT hardware is present
  bitlocker = @{ on = $blOn; percent = $bl.EncryptionPercentage } # BitLocker state
  msAccounts = $ms                                                # how many Microsoft accounts (no names)
  findMyDevice = $(if ($null -ne $fmd) { [int]$fmd })             # 0, 1 or null
}                                                                 # end of the answer
