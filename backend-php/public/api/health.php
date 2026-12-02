<?php
declare(strict_types=1);
require_once __DIR__ . '/../../src/bootstrap.php';
require_method('GET');
try { db()->query('SELECT 1'); json_response(['ok'=>true,'service'=>'UNHEVAL PHP API','database'=>'connected']); }
catch (Throwable $e) { error_log((string)$e); json_response(['ok'=>false,'service'=>'UNHEVAL PHP API','database'=>'unavailable','error'=>'No se pudo conectar. Revisa config/config.php y que la base de datos exista.'], 503); }
