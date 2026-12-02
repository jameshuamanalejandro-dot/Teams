<?php
declare(strict_types=1);
function current_user(): ?array {
    if (empty($_SESSION['user']) || !is_array($_SESSION['user'])) return null;
    return $_SESSION['user'];
}
function require_auth(): array {
    $u = current_user(); if (!$u) json_response(['ok'=>false,'error'=>'Debes iniciar sesión.'], 401); return $u;
}
function require_role(array $roles): array {
    $u = require_auth(); if (!in_array($u['role'], $roles, true)) json_response(['ok'=>false,'error'=>'No tienes permiso para esta operación.'], 403); return $u;
}
function ensure_csrf(): string {
    if (empty($_SESSION['csrf_token'])) $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf_token'];
}
