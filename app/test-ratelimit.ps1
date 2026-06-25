Write-Host "====================================="
Write-Host " APISIX RATE LIMIT TEST "
Write-Host "====================================="

# Login terlebih dahulu
try {

    $login = Invoke-RestMethod `
        -Method POST `
        -Uri "http://localhost:9080/api/login" `
        -ContentType "application/json" `
        -Body '{"username":"admin","password":"admin123"}'

    $token = $login.token

    Write-Host "Login SUCCESS"
}
catch {

    Write-Host "Login FAILED"
    Write-Host $_.Exception.Message
    exit

}

Write-Host ""
Write-Host "Mengirim 10 request beruntun..."
Write-Host ""

for ($i = 1; $i -le 10; $i++) {

    try {

        $r = Invoke-WebRequest `
            -Uri "http://localhost:9080/api/buku" `
            -Headers @{
                Authorization = "Bearer $token"
            } `
            -UseBasicParsing

        Write-Host "Request $i => SUCCESS (Status $($r.StatusCode))"

    }
    catch {

        $msg = $_.Exception.Message

        if ($msg -match "429") {
            Write-Host "Request $i => BLOCKED BY RATE LIMIT (429)"
        }
        else {
            Write-Host "Request $i => FAILED"
            Write-Host $msg
        }

    }

}

Write-Host ""
Write-Host "====================================="
Write-Host " TEST SELESAI "
Write-Host "====================================="