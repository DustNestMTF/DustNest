<?php

ini_set('display_errors', 1);
error_reporting(E_ALL);
// 数据库文件路径，存放在 api 目录下
$dbFile = __DIR__ . '/comments.db';

// 打开/创建数据库
$db = new PDO('sqlite:' . $dbFile);
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

// 创建留言表（新增了 email 和 website 字段以匹配前端表单）
$db->exec("
    CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL DEFAULT '匿名',
        email TEXT,
        website TEXT,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    )
");