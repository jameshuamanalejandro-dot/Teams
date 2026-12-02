<?php
declare(strict_types=1);
require_once __DIR__ . '/../../src/bootstrap.php';
require_method('GET'); $u = current_user();
json_response(['ok'=>true,'authenticated'=>(bool)$u,'user'=>$u,'csrf_token'=>$u ? ensure_csrf() : null]);
