param([switch]$WithTests,[string]$GameSource,[string]$SigningDirectory)
$ErrorActionPreference = 'Stop'
$projectDirectory = $PSScriptRoot
$sdkDirectory = Join-Path $env:LOCALAPPDATA 'Android/Sdk'
if (-not (Test-Path -LiteralPath (Join-Path $sdkDirectory 'platforms/android-36/android.jar'))) { throw 'Android SDK 36 não encontrado.' }
$gradleExecutable = Join-Path $env:USERPROFILE '.gradle/wrapper/dists/gradle-8.14.3-bin/cv11ve7ro1n3o1j4so8xd9n66/gradle-8.14.3/bin/gradle.bat'
if (Test-Path -LiteralPath (Join-Path $projectDirectory 'gradlew.bat')) { $gradleExecutable = Join-Path $projectDirectory 'gradlew.bat' }
if (-not (Test-Path -LiteralPath $gradleExecutable)) { throw 'Gradle 8.14.3 não encontrado.' }
Set-Content -LiteralPath (Join-Path $projectDirectory 'local.properties') -Value ('sdk.dir=' + $sdkDirectory.Replace('\','/')) -Encoding ascii
$signingDirectory = if ($SigningDirectory) { (Resolve-Path -LiteralPath $SigningDirectory).Path } else { Join-Path $projectDirectory '.signing' }
New-Item -ItemType Directory -Path $signingDirectory -Force | Out-Null
$keyFile = Join-Path $signingDirectory 'horizonte.jks'
$passwordFile = Join-Path $signingDirectory 'password.dpapi'
if ($SigningDirectory -and -not (Test-Path -LiteralPath $keyFile)) { throw 'A assinatura original não foi encontrada; ela não será substituída.' }
if (Test-Path -LiteralPath $keyFile) {
    if (-not (Test-Path -LiteralPath $passwordFile)) { throw 'A chave existente precisa da senha original; ela não será substituída.' }
    $secret = Get-Content -LiteralPath $passwordFile | ConvertTo-SecureString
    $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    try { $env:HORIZONTE_SIGN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer) }
} else {
    $keyBytes = New-Object byte[] 32
    [Security.Cryptography.RandomNumberGenerator]::Fill($keyBytes)
    $env:HORIZONTE_SIGN_PASSWORD = [Convert]::ToBase64String($keyBytes)
    $env:HORIZONTE_SIGN_PASSWORD | ConvertTo-SecureString -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -LiteralPath $passwordFile -Encoding ascii
    & keytool -genkeypair -keystore $keyFile -storetype JKS -storepass:env HORIZONTE_SIGN_PASSWORD -keypass:env HORIZONTE_SIGN_PASSWORD -alias horizonte -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Horizonte, OU=Mobile, O=Horizonte' -noprompt
    if ($LASTEXITCODE -ne 0) { throw 'Não foi possível criar a assinatura.' }
}
try {
    $env:HORIZONTE_SIGNING_DIR = $signingDirectory
    $gameDirectory = if ($GameSource) { (Resolve-Path -LiteralPath $GameSource).Path } else { Join-Path $projectDirectory '../dist' }
    $assetsDirectory = Join-Path $projectDirectory 'app/src/main/assets'
    if (Test-Path -LiteralPath $gameDirectory) {
        New-Item -ItemType Directory -Path $assetsDirectory -Force | Out-Null
        Get-ChildItem -LiteralPath $gameDirectory | Copy-Item -Destination $assetsDirectory -Recurse -Force
        $iconSource = Join-Path $gameDirectory 'horizonte-ui/assets/app-icon-512.png'
        Copy-Item -LiteralPath $iconSource -Destination (Join-Path $projectDirectory 'app/src/main/res/drawable/brand_icon.png') -Force
        New-Item -ItemType Directory -Path (Join-Path $projectDirectory 'app/src/main/res/mipmap-nodpi') -Force | Out-Null
        Copy-Item -LiteralPath $iconSource -Destination (Join-Path $projectDirectory 'app/src/main/res/mipmap-nodpi/ic_launcher.png') -Force
    }
    Push-Location $projectDirectory
    try {
        $buildTasks = @('assembleRelease','--console=plain','--no-daemon')
        if ($WithTests) { $buildTasks = @('assembleRelease','assembleReleaseAndroidTest','--console=plain','--no-daemon') }
        & $gradleExecutable @buildTasks
        if ($LASTEXITCODE -ne 0) { throw 'A compilação Android falhou.' }
    } finally { Pop-Location }
} finally {
    Remove-Item Env:HORIZONTE_SIGN_PASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:HORIZONTE_SIGNING_DIR -ErrorAction SilentlyContinue
}
