<?php
declare(strict_types=1);
// Uso CLI: php scripts/create_user.php "Nombre" correo@unheval.edu.pe rol
if (PHP_SAPI !== 'cli') { http_response_code(403); exit("Solo CLI.\n"); }
require_once __DIR__ . '/../src/bootstrap.php';
if ($argc < 4) { fwrite(STDERR, "Uso: php scripts/create_user.php \"Nombre completo\" correo rol\nRoles: estudiante, docente, administradora\n"); exit(1); }
$name = trim($argv[1]); $email = strtolower(trim($argv[2])); $role = $argv[3];
if ($name === '' || !filter_var($email,FILTER_VALIDATE_EMAIL) || !in_array($role,['estudiante','docente','administradora'],true)) { fwrite(STDERR,"Datos inválidos.\n"); exit(1); }
if (function_exists('posix_isatty') && !posix_isatty(STDIN)) { fwrite(STDERR,"Ejecuta interactivamente para introducir la contraseña.\n"); exit(1); }
fwrite(STDOUT,'Contraseña inicial (no se mostrará): '); system('stty -echo'); $password = trim((string)fgets(STDIN)); system('stty echo'); fwrite(STDOUT,"\n");
if (strlen($password) < 12) { fwrite(STDERR,"Usa al menos 12 caracteres.\n"); exit(1); }
$hash = password_hash($password, PASSWORD_DEFAULT);
$q = db()->prepare('INSERT INTO users (full_name,email,password_hash,role) VALUES (:name,:email,:hash,:role)');
$q->execute(['name'=>$name,'email'=>$email,'hash'=>$hash,'role'=>$role]);
fwrite(STDOUT,"Usuario creado con ID ".db()->lastInsertId().". Guarda la contraseña de forma segura.\n");
