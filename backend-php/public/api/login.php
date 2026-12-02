<?php
declare(strict_types=1);
require_once __DIR__ . '/../../src/bootstrap.php';
require_method('POST'); require_csrf();
$in = request_json();
$email = strtolower(trim((string)($in['email'] ?? '')));
$password = (string)($in['password'] ?? '');
$expectedRole = (string)($in['expected_role'] ?? '');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '' || strlen($password) > 1024 || !in_array($expectedRole, ['docente','administradora'], true)) {
    json_response(['ok'=>false,'error'=>'Ingresa un correo, código y tipo de acceso válidos.'], 422);
}
try {
    // Bloqueo básico: 8 intentos fallidos en 15 minutos por correo + IP.
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $lim = db()->prepare("SELECT COUNT(*) FROM login_attempts WHERE email=:email AND ip_address=:ip AND succeeded=0 AND created_at >= (NOW() - INTERVAL 15 MINUTE)");
    $lim->execute(['email'=>$email,'ip'=>$ip]);
    if ((int)$lim->fetchColumn() >= 8) json_response(['ok'=>false,'error'=>'Demasiados intentos. Espera 15 minutos e inténtalo nuevamente.'], 429);

    $q = db()->prepare('SELECT id, full_name, email, password_hash, role, status FROM users WHERE email = :email LIMIT 1');
    $q->execute(['email'=>$email]); $row = $q->fetch();
    $valid = $row && $row['status'] === 'active' && $row['role'] === $expectedRole && password_verify($password, $row['password_hash']);
    $log = db()->prepare('INSERT INTO login_attempts (email,ip_address,succeeded) VALUES (:email,:ip,:ok)');
    $log->execute(['email'=>$email,'ip'=>$ip,'ok'=>$valid ? 1 : 0]);
    if (!$valid) json_response(['ok'=>false,'error'=>'Correo o código incorrecto, o el usuario no tiene permiso para este acceso.'], 401);
    session_regenerate_id(true);
    $_SESSION['user'] = ['id'=>(int)$row['id'],'name'=>$row['full_name'],'email'=>$row['email'],'role'=>$row['role']];
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    json_response(['ok'=>true,'user'=>$_SESSION['user'],'csrf_token'=>$_SESSION['csrf_token']]);
} catch (Throwable $e) { error_log((string)$e); json_response(['ok'=>false,'error'=>'No se pudo procesar el inicio de sesión. Verifica la configuración del servidor.'], 500); }
