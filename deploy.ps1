$ErrorActionPreference = "Stop"
Set-Location "c:\Users\qhuang\Desktop\VScode\RFT\pharma-rtrt-demo"

Write-Host "=== Get account key ==="
$key = az storage account keys list --account-name yennow --resource-group hansen --query "[0].value" -o tsv
if (-not $key) { Write-Host "Failed to get key"; exit 1 }
Write-Host "Got key (len=$($key.Length))"

Write-Host "=== 2. Get web endpoint ==="
$endpoint = az storage account show --name yennow --resource-group hansen --query "primaryEndpoints.web" -o tsv
Write-Host "Endpoint: $endpoint"

Write-Host ""
Write-Host "=== 3. Clear existing `$web ==="
az storage blob delete-batch --account-name yennow --account-key $key --source "`$web" 2>&1 | Select-Object -Last 3

Write-Host ""
Write-Host "=== 4. Upload out/ to `$web ==="
az storage blob upload-batch --account-name yennow --account-key $key --source out --destination "`$web" --overwrite --content-cache "no-cache" 2>&1 | Select-Object -Last 8

Write-Host ""
Write-Host "=== 5. Verify ==="
az storage blob list --account-name yennow --account-key $key --container-name "`$web" --query "[].{name:name, size:properties.contentLength}" -o table 2>&1 | Select-Object -First 30

Write-Host ""
Write-Host "================================="
Write-Host "DEPLOYED. URL: $endpoint"
Write-Host "================================="

Start-Sleep -Seconds 3
try {
  $r = Invoke-WebRequest -Uri $endpoint -UseBasicParsing -TimeoutSec 15
  "HTTP $($r.StatusCode), size=$($r.Content.Length) bytes"
  if ($r.Content -match "<title>([^<]+)</title>") { "Page title: $($matches[1])" }
} catch {
  "Health check failed: $($_.Exception.Message)"
}
