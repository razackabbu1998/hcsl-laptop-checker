# File: scripts/ps/network.ps1
# What it is for: Wi-Fi adapter, signal and nearby networks (netsh wlan), and the Bluetooth adapter.
# Uses: scripts/ps/_common.ps1; netsh, Get-NetAdapter, Get-PnpDevice.
# Used by: electron/collectors.cjs ("network") for src/checks/wifi.js and src/checks/bluetooth.js.

. "$PSScriptRoot\_common.ps1"                                     # load Safe and Out-Json

$wlan   = Safe { Get-NetAdapter -Physical | Where-Object { $_.InterfaceDescription -match 'Wi-?Fi|Wireless|802\.11|WLAN' } | Select-Object -First 1 }   # the Wi-Fi adapter
$iface  = Safe { netsh wlan show interfaces | Out-String }       # its state and signal
$nets   = Safe { netsh wlan show networks mode=bssid | Out-String }   # networks it can see
$blocked = $nets -match 'location'                                # Windows 11 needs location permission before it lists networks
$count  = $(if ($nets -and -not $blocked) { ([regex]::Matches($nets, '(?m)^SSID \d+ :')).Count })   # number of networks seen
$best   = $(if ($nets -and -not $blocked) { ([regex]::Matches($nets, 'Signal\s*:\s*(\d+)%') | ForEach-Object { [int]$_.Groups[1].Value } | Measure-Object -Maximum).Maximum })   # strongest signal seen
$bt     = Safe { Get-PnpDevice -Class Bluetooth -PresentOnly | Where-Object { $_.FriendlyName -match 'Bluetooth|Wireless|BT' -and $_.FriendlyName -notmatch 'Enumerator|Device \(|LE Generic|Avrcp|RFCOMM' } | Select-Object -First 1 }   # the Bluetooth radio itself, not its helper devices

Out-Json @{                                                       # print the answer
  wifi = @{                                                       # Wi-Fi part
    adapter   = [bool]$wlan                                       # is there an adapter
    name      = $wlan.InterfaceDescription                        # its name
    state     = $(if ($iface -match 'State\s*:\s*(.+)') { $Matches[1].Trim() })   # connected or not
    signal    = $(if ($iface -match 'Signal\s*:\s*(\d+)%') { [int]$Matches[1] })   # signal of the current network
    networks  = $count                                            # networks seen ($null if Windows blocked the scan)
    bestSignal = $best                                            # strongest signal seen
  }                                                               # end of Wi-Fi
  bluetooth = @{                                                  # Bluetooth part
    adapter = [bool]$bt                                           # is there a radio
    ok      = ($bt.Status -eq 'OK')                               # is it working
    name    = $bt.FriendlyName                                    # its name
    service = "$(Safe { (Get-Service bthserv).Status })"         # the Bluetooth service state
  }                                                               # end of Bluetooth
}                                                                 # end of the answer
