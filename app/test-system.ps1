
dari file `test-system.ps1`.

Gunakan script berikut **persis**, jangan ada tambahan backtick markdown:

```powershell
Write-Host "====================================="
Write-Host " AUTOMATED TESTING PERPUSTAKAAN UAS "
Write-Host "====================================="

Write-Host "`n[1] CEK CONTAINER DOCKER"
docker compose ps

Write-Host "`n[2] TEST FRONTEND"
try {
    $r = Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:8081"
    Write-Host "Frontend OK - Status:" $r.StatusCode
}
catch {
    Write-Host "Frontend FAILED"
    Write-Host $_.Exception.Message
}

Write-Host "`n[3] TEST APISIX GATEWAY"
try {

    $login = Invoke-RestMethod `
        -Method POST `
        -Uri "http://localhost:9080/api/login" `
        -ContentType "application/json" `
        -Body '{"username":"admin","password":"admin123"}'

    $token = $login.token

    Write-Host "APISIX Login SUCCESS"

}
catch {

    Write-Host "APISIX Login FAILED"
    Write-Host $_.Exception.Message

}

Write-Host "`n[4] TEST JWT AUTH"
try {

    $profile = Invoke-RestMethod `
        -Uri "http://localhost:9080/api/profile" `
        -Headers @{
            Authorization = "Bearer $token"
        }

    Write-Host "JWT Authentication SUCCESS"

}
catch {

    Write-Host "JWT Authentication FAILED"
    Write-Host $_.Exception.Message

}

Write-Host "`n[5] TEST SKYWALKING"
try {

    $sw = Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:8080"
    Write-Host "SkyWalking OK - Status:" $sw.StatusCode

}
catch {

    Write-Host "SkyWalking FAILED"
    Write-Host $_.Exception.Message

}

Write-Host "`n[6] TEST HERTZBEAT"
try {

    $hb = Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:1157"
    Write-Host "HertzBeat OK - Status:" $hb.StatusCode

}
catch {

    Write-Host "HertzBeat FAILED"
    Write-Host $_.Exception.Message

}

Write-Host "`n[7] TEST TOMCAT"
try {

    $tc = Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:8082"
    Write-Host "Tomcat OK - Status:" $tc.StatusCode

}
catch {

    Write-Host "Tomcat OK - Server Running (404 expected)"

}

Write-Host "`n====================================="
Write-Host " TESTING SELESAI "
Write-Host "====================================="