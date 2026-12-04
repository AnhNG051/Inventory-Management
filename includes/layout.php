<?php
// Page layout. Call page_start("Title") at the top of a page and page_end() at the bottom.
// Login and register use page_start("Title", true) to hide the menu.
// Icons and the landscape are inline SVG (markup, not style attributes), so the strict
// Content-Security-Policy in functions.php still works.

// line icons, drawn with the current text color
const ICONS = [
    "dashboard" => '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>',
    "products"  => '<path d="M3 7.5 12 3l9 4.5-9 4.5z"/><path d="M3 7.5v9L12 21l9-4.5v-9"/><path d="M12 12v9"/>',
    "contacts"  => '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14c2.6.3 4.5 2.6 4.5 5.5"/>',
    "purchases" => '<path d="M2 6h11v10H2z"/><path d="M13 9.5h4.5L21 13v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    "sales"     => '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.6"/>',
    "stock"     => '<path d="M7 20V4M3 8l4-4 4 4"/><path d="M17 4v16M13 16l4 4 4-4"/>',
    "reports"   => '<path d="M3 21h18"/><path d="M6 17v-5M11 17V6M16 17v-8M20 17v-3"/>',
    "admin"     => '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    "value"     => '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    "alert"     => '<path d="M12 3.5 22 20.5H2z"/><path d="M12 10v4.5M12 17.5v.01"/>',
    "leaf"      => '<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19c3-4 6-7 10-9"/>',
    "spark"     => '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    "logout"    =>'<path d="M15 4h4v16h-4"/><path d="m10 8-4 4 4 4M6 12h10"/>',
];

function icon($name) {
    echo '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"'
       . ' stroke-linejoin="round" aria-hidden="true" focusable="false">' . ICONS[$name] . '</svg>';
}

// morning, afternoon or evening: picks the greeting and the sky colors of the landscape
function daypart() {
    $hour = (int) date("G");
    return $hour < 12 ? "morning" : ($hour < 18 ? "afternoon" : "evening");
}

// a small landscape: sky, sun (moon in the evening), three mountain ranges and pines.
// Each <g data-depth> layer moves a little with the mouse in app.js, so it looks deep.
function scene() {
    $pines = "";
    foreach ([[18, 196, 50], [52, 200, 36], [92, 198, 44], [560, 200, 30], [690, 196, 56], [728, 200, 40], [768, 197, 50]] as [$x, $y, $height]) {
        for ($i = 0; $i < 3; $i++) {   // three stacked triangles make one pine
            $top = $y - $height + $i * $height * 0.22;
            $bottom = $y - $height * 0.38 + $i * $height * 0.19;
            $half = $height * (0.2 + $i * 0.07);
            $pines .= sprintf("M%.1f %.1f L%.1f %.1f L%.1f %.1f Z ", $x, $top, $x + $half, $bottom, $x - $half, $bottom);
        }
    }
    ?>
    <svg class="scene" viewBox="0 0 800 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <defs>
            <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" class="sky-top"/><stop offset="1" class="sky-bottom"/>
            </linearGradient>
        </defs>
        <rect width="800" height="200" fill="url(#scene-sky)"/>
        <g class="stars">
            <circle cx="120" cy="72" r="1.4"/><circle cx="240" cy="66" r="1"/><circle cx="330" cy="84" r="1.2"/>
            <circle cx="470" cy="70" r="1.5"/><circle cx="540" cy="90" r="1"/><circle cx="760" cy="74" r="1.3"/>
        </g>
        <g class="layer" data-depth="0.15">
            <circle class="sun-glow" cx="640" cy="96" r="40"/>
            <circle class="sun" cx="640" cy="96" r="20"/>
        </g>
        <g class="clouds">
            <path d="M150 92a14 14 0 0 1 26-6 11 11 0 0 1 18 9h-50a9 9 0 0 1 6-3z"/>
            <path d="M420 80a12 12 0 0 1 22-5 9 9 0 0 1 15 8h-43a8 8 0 0 1 6-3z"/>
        </g>
        <g class="layer" data-depth="0.3">
            <path class="m3" d="M-40 130 L60 92 L140 118 L230 74 L320 116 L400 88 L480 122 L570 80 L650 112 L730 84 L840 116 V200 H-40Z"/>
        </g>
        <g class="layer" data-depth="0.6">
            <path class="m2" d="M-40 160 L50 134 L130 150 L210 120 L300 156 L380 132 L460 160 L530 128 L610 152 L700 124 L840 158 V200 H-40Z"/>
        </g>
        <g class="layer" data-depth="1">
            <path class="m1" d="M-40 184 C100 160 220 178 330 172 C450 166 520 152 640 170 C720 180 770 172 840 166 V200 H-40Z"/>
            <path class="pines" d="<?= trim($pines) ?>"/>
        </g>
    </svg>
    <?php
}

// menu link with its icon; it gets a box on its own page
function nav_link($file, $label, $iconName) {
    $current = basename($_SERVER["SCRIPT_NAME"]) == $file ? ' class="current" aria-current="page"' : "";
    echo '<a href="' . h($file) . '"' . $current . '>';
    icon($iconName);
    echo '<span>' . h($label) . '</span></a>';
}

// file URL with its change time added (style.css?v=123...), so browsers load the newest version after an edit
function asset($path) {
    return "../assets/" . $path . "?v=" . @filemtime(__DIR__ . "/../assets/" . $path);
}

// effects are on unless the user switched them off with the sidebar button (remembered in the "fx" cookie)
function effects_off() {
    return ($_COOKIE["fx"] ?? "") === "off";
}

function page_start($title, $public = false) {
?>
<!DOCTYPE html>
<html lang="en"<?= effects_off() ? ' class="fx-off"' : "" ?>>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= h($title) ?> - Inventory System</title>
    <link rel="stylesheet" href="<?= h(asset("css/style.css")) ?>">
</head>
<body>
<div class="app">
<?php if (!$public): ?>
    <aside class="sidebar">
        <div class="side">
            <span class="brand"><span class="brand-mark"><?php icon("leaf"); ?></span>Inventory System</span>
            <nav>
                <?php
                nav_link("dashboard.php", "Dashboard", "dashboard");
                nav_link("products.php", "Products", "products");
                nav_link("contacts.php", "Contacts", "contacts");
                nav_link("purchase_orders.php", "Purchases", "purchases");
                nav_link("sales_orders.php", "Sales", "sales");
                nav_link("stock.php", "Stock", "stock");
                nav_link("reports.php", "Reports", "reports");
                if (is_admin()) {
                    nav_link("admin.php", "Admin", "admin");
                }
                ?>
            </nav>
            <form method="post" action="login.php" class="account">
                <?php csrf_field(); ?>
                <input type="hidden" name="action" value="logout">
                <a href="profile.php" class="who">
                    <span class="avatar" aria-hidden="true"><?= h(strtoupper(substr($_SESSION["username"], 0, 1))) ?></span>
                    <span><?= h($_SESSION["username"]) ?> <small>(<?= h($_SESSION["role"]) ?>)</small></span>
                </a>
                <button type="button" class="btn small" data-fx-toggle aria-pressed="<?= effects_off() ? "false" : "true" ?>">
                    <?php icon("spark"); ?> <span>Effects: <?= effects_off() ? "Off" : "On" ?></span>
                </button>
                <button type="submit" class="btn small"><?php icon("logout"); ?> Logout</button>
            </form>
        </div>
    </aside>
<?php endif; ?>
<div class="content">
<?php if ($public): ?>
    <header class="topbar"><span class="brand"><span class="brand-mark"><?php icon("leaf"); ?></span>Inventory System</span></header>
<?php endif; ?>
<main class="container">
    <?php show_flash(); ?>
<?php
}

function page_end() {
?>
</main>
<footer class="footer">INFO 3135 Course Project - Inventory Management System</footer>
</div>
</div>
<script src="<?= h(asset("js/app.js")) ?>"></script>
</body>
</html>
<?php
}
