<?php
declare(strict_types=1);
function db(): PDO {
    static $pdo = null;
    global $config;
    if ($pdo instanceof PDO) return $pdo;
    $d = $config['db'];
    if (($d['driver'] ?? '') !== 'mysql') throw new RuntimeException('Esta plantilla usa MySQL/MariaDB. Adaptar el driver si la universidad utiliza Oracle o SQL Server.');
    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=%s', $d['host'], $d['port'], $d['database'], $d['charset'] ?? 'utf8mb4');
    $pdo = new PDO($dsn, $d['username'], $d['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}
