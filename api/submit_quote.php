<?php
// api/submit_quote.php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $content = isset($input['content']) ? trim($input['content']) : '';

    // 简单校验
    if ($content === '' || mb_strlen($content, 'UTF-8') > 200) {
        http_response_code(400);
        echo json_encode(['error' => '内容为空或超长'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 目标文件路径
    $file = __DIR__ . '/../data/pending_quotes.json';

    // 确保 data 目录存在
    if (!is_dir(dirname($file))) {
        mkdir(dirname($file), 0755, true);
    }

    // 读取已有的 JSON 数组，如果没有则初始化为空数组
    $currentData = file_exists($file) ? json_decode(file_get_contents($file), true) : [];
    if (!is_array($currentData)) $currentData = [];

    // 把新投稿加进去
    $currentData[] = [
        'time' => date('Y-m-d H:i:s'),
        'content' => $content
    ];

    // 重新写入文件（JSON_PRETTY_PRINT 让你直接打开时格式清晰，方便阅读）
    file_put_contents($file, json_encode($currentData, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));

    http_response_code(200);
    echo json_encode(['message' => '投稿成功'], JSON_UNESCAPED_UNICODE);
    exit;
}