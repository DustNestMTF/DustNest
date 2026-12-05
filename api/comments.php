<?php
// 允许跨域请求（解决 Live Server 端口不同的问题）
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require __DIR__ . '/db.php';
header('Content-Type: application/json; charset=utf-8');

$method = $_SERVER['REQUEST_METHOD'];

// 获取留言列表
// 获取留言列表
if ($method === 'GET') {
    $rows = $db->query("SELECT id, name, content, strftime('%Y-%m-%d %H:%M:%S', created_at) AS created_at FROM comments ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);
    // 把查询出来的数据转成 JSON 输出给前端！
    echo json_encode($rows, JSON_UNESCAPED_UNICODE);
    exit;
}

// 提交留言
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    // 获取表单数据，昵称为空时默认“匿名”
    $name = isset($input['name']) && trim($input['name']) !== '' ? trim($input['name']) : '匿名';
    $email = isset($input['email']) ? trim($input['email']) : '';
    $website = isset($input['website']) ? trim($input['website']) : '';
    $content = isset($input['content']) ? trim($input['content']) : '';

    // 校验内容
    if ($content === '') {
        http_response_code(400);
        echo json_encode(['error' => '留言内容不能为空'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 截断长度，防止超长注入
    $name = mb_substr($name, 0, 20, 'UTF-8');
    $content = mb_substr($content, 0, 500, 'UTF-8');
    $email = mb_substr($email, 0, 50, 'UTF-8');
    $website = mb_substr($website, 0, 100, 'UTF-8');

    // 插入数据库
    $stmt = $db->prepare("INSERT INTO comments (name, email, website, content) VALUES (?, ?, ?, ?)");
    $stmt->execute([$name, $email, $website, $content]);

    // 返回新插入的数据
    $newId = $db->lastInsertId();
    $stmt = $db->prepare("SELECT id, name, content, strftime('%Y-%m-%d %H:%M:%S', created_at) AS created_at FROM comments WHERE id = ?");
    $stmt->execute([$newId]);
    $newComment = $stmt->fetch(PDO::FETCH_ASSOC);

    http_response_code(201);
    echo json_encode($newComment, JSON_UNESCAPED_UNICODE);
    exit;
}