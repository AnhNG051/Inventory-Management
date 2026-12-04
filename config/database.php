<?php
// Database connection (PDO). XAMPP settings: user root, no password.
$host = "localhost";
$port = 3307;          // MySQL port of the presenting computer (the XAMPP default is 3306)
$dbname = "inventory_full_db";
$user = "root";
$pass = "";

// A computer with different settings can put them in config/database.local.php, for example:
//     <?php $port = 3306;
// That file is listed in .gitignore, so it never goes to GitHub and never changes anyone else's settings.
if (is_file(__DIR__ . "/database.local.php")) {
    require __DIR__ . "/database.local.php";
}

try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,   // real prepared statements
    ]);
    // use the same clock as PHP (America/Vancouver, set in functions.php), so NOW() and CURDATE()
    // agree with date() in PHP: "today", "this month" and the report date ranges line up
    $pdo->exec("SET time_zone = " . $pdo->quote(date("P")));
} catch (PDOException $e) {
    exit("Database connection failed (port $port). Check config/database.php and that MySQL is running.");
}
