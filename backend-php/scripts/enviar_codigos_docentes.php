<?php
declare(strict_types=1);
// Ejecutar una sola vez desde terminal: php scripts/enviar_codigos_docentes.php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit("Solo CLI.\n"); }
require_once __DIR__ . '/../src/bootstrap.php';
$csv = __DIR__ . '/../database/docentes_autorizados.csv';
if (!is_file($csv)) { fwrite(STDERR,"No existe database/docentes_autorizados.csv\n"); exit(1); }
$cfg = $GLOBALS['config']['mail'] ?? [];
$from = (string)($cfg['from_email'] ?? ''); $fromName = (string)($cfg['from_name'] ?? 'Portal UNHEVAL');
if (!filter_var($from,FILTER_VALIDATE_EMAIL)) { fwrite(STDERR,"Configura mail.from_email en config/config.php\n"); exit(1); }
$fh=fopen($csv,'r'); $headers=fgetcsv($fh); $sent=0; $skipped=0; $failed=0;
while (($r=fgetcsv($fh)) !== false) {
    $item=array_combine($headers,$r); $name=trim((string)$item['full_name']); $email=strtolower(trim((string)$item['email']));
    if ($name==='' || !filter_var($email,FILTER_VALIDATE_EMAIL) || !str_ends_with($email,'@epgunheval.edu.pe')) { $failed++; fwrite(STDERR,"Fila inválida: {$email}\n"); continue; }
    $find=db()->prepare('SELECT id,status FROM users WHERE email=:email LIMIT 1'); $find->execute(['email'=>$email]); $existing=$find->fetch();
    if ($existing && $existing['status']==='active') { $skipped++; continue; } // Nunca reemplaza un código ya activo.
    $alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; $code='';
    for ($i=0; $i<20; $i++) $code .= $alphabet[random_int(0, strlen($alphabet)-1)]; // 20 caracteres, sin símbolos ambiguos.
    $hash=password_hash($code,PASSWORD_DEFAULT);
    if ($existing) {
        $upd=db()->prepare("UPDATE users SET full_name=:name,password_hash=:hash,role='docente',status='inactive' WHERE id=:id");
        $upd->execute(['name'=>$name,'hash'=>$hash,'id'=>$existing['id']]);
        $userId=(int)$existing['id'];
    } else {
        $ins=db()->prepare("INSERT INTO users(full_name,email,password_hash,role,status) VALUES(:name,:email,:hash,'docente','inactive')");
        $ins->execute(['name'=>$name,'email'=>$email,'hash'=>$hash]); $userId=(int)db()->lastInsertId();
    }
    $subject='Código de acceso al Portal Docente UNHEVAL';
    $body="Estimado/a {$name},\n\nSe ha generado tu código de acceso personal al Portal Docente UNHEVAL:\n\n{$code}\n\nIngresa con tu correo institucional y este código. Es una credencial permanente: no la compartas ni la reenvíes. Si crees que fue expuesta, solicita al administrador que la renueve.\n\nSi no esperabas este mensaje, comunícate con soporte institucional.\n\nPortal UNHEVAL";
    $headersMail="From: {$fromName} <{$from}>\r\n".'Content-Type: text/plain; charset=UTF-8';
    $ok=@mail($email,'=?UTF-8?B?'.base64_encode($subject).'?=',$body,$headersMail);
    if ($ok) {
        $active=db()->prepare("UPDATE users SET status='active' WHERE id=:id"); $active->execute(['id'=>$userId]); $sent++;
        fwrite(STDOUT,"Enviado: {$email}\n");
    } else {
        // La cuenta queda inactiva; al volver a ejecutar el script se genera otro código y se reintenta.
        $failed++; fwrite(STDERR,"No se pudo enviar a {$email}; cuenta queda inactiva para reintento.\n");
    }
}
fclose($fh);
printf("\nResultado: enviados=%d, ya activos omitidos=%d, fallidos=%d\n",$sent,$skipped,$failed);
