<?php
declare(strict_types=1);
require_once __DIR__ . '/../../src/bootstrap.php';
require_method('GET');
json_response(['ok'=>true,'csrf_token'=>ensure_csrf()]);
