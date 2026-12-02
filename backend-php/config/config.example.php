<?php
declare(strict_types=1);
/** Copia a config/config.php. Nunca publiques ese archivo. */
return [
    'app_env' => 'development',
    'app_url' => 'http://localhost/unheval',
    'session_name' => 'UNHEVAL_SESSION',
    'db' => [
        'driver' => 'mysql', 'host' => '127.0.0.1', 'port' => '3306',
        'database' => 'unheval_portal', 'username' => 'CAMBIAR_USUARIO',
        'password' => 'CAMBIAR_CONTRASENA', 'charset' => 'utf8mb4',
    ],
    // La función mail() depende de que el hosting/servidor tenga correo saliente configurado.
    // En producción, TI debe proporcionar el relay SMTP institucional o integrar un proveedor SMTP.
    'mail' => [
        'from_email' => 'CAMBIAR_REMITENTE@epgunheval.edu.pe',
        'from_name' => 'Portal UNHEVAL',
    ],
];
