<?php
declare(strict_types=1);
require_once __DIR__ . '/../../src/bootstrap.php';
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'GET') {
    $u = current_user();
    if (!$u) json_response(['ok'=>false,'error'=>'Debes iniciar sesión.'], 401);
    $q = db()->prepare("SELECT id, title, body, audience, published_at, created_by FROM announcements WHERE is_published = 1 AND (audience = 'all' OR audience = :role) ORDER BY published_at DESC, id DESC LIMIT 100");
    $q->execute(['role'=>$u['role']]); json_response(['ok'=>true,'data'=>$q->fetchAll()]);
}
if ($method === 'POST') {
    require_role(['administradora']); require_csrf(); $in = request_json();
    $title = trim((string)($in['title'] ?? '')); $body = trim((string)($in['body'] ?? '')); $audience = (string)($in['audience'] ?? 'all');
    if ($title === '' || strlen($title) > 720 || $body === '' || !in_array($audience, ['all','estudiante','docente','administradora'], true)) json_response(['ok'=>false,'error'=>'Revisa el título, contenido y destinatario.'], 422);
    $q = db()->prepare('INSERT INTO announcements (title, body, audience, is_published, published_at, created_by) VALUES (:title,:body,:audience,1,NOW(),:uid)');
    $q->execute(['title'=>$title,'body'=>$body,'audience'=>$audience,'uid'=>current_user()['id']]);
    json_response(['ok'=>true,'id'=>(int)db()->lastInsertId()], 201);
}
if ($method === 'DELETE') {
    require_role(['administradora']); require_csrf(); $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
    if (!$id) json_response(['ok'=>false,'error'=>'ID inválido.'], 422);
    $q = db()->prepare('UPDATE announcements SET is_published=0 WHERE id=:id'); $q->execute(['id'=>$id]);
    json_response(['ok'=>true,'affected'=>$q->rowCount()]);
}
header('Allow: GET, POST, DELETE'); json_response(['ok'=>false,'error'=>'Método no permitido.'], 405);
