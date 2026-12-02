<?php
declare(strict_types=1);
require_once __DIR__ . '/../../src/bootstrap.php';
require_method('POST'); require_csrf();
$_SESSION = [];
if (ini_get('session.use_cookies')) { $p = session_get_cookie_params(); setcookie(session_name(), '', ['expires'=>time()-42000,'path'=>$p['path'],'domain'=>$p['domain'],'secure'=>$p['secure'],'httponly'=>$p['httponly'],'samesite'=>'Lax']); }
session_destroy(); json_response(['ok'=>true,'message'=>'Sesión cerrada.']);
