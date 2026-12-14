<?php
function extras_dir(): string {
    return dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
}

function extras_file(): string {
    return extras_dir() . DIRECTORY_SEPARATOR . 'user_extras.json';
}

function extras_ensure_storage(): void {
    $dir = extras_dir();
    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
    $htaccess = $dir . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($htaccess)) {
        @file_put_contents($htaccess, "Deny from all\n");
    }
    $file = extras_file();
    if (!file_exists($file)) {
        @file_put_contents($file, json_encode(['users' => [], 'feedback' => []], JSON_PRETTY_PRINT), LOCK_EX);
    }
}

function extras_read(): array {
    extras_ensure_storage();
    $raw = @file_get_contents(extras_file());
    $data = json_decode($raw ?: '', true);
    if (!is_array($data)) {
        $data = [];
    }
    if (!isset($data['users']) || !is_array($data['users'])) {
        $data['users'] = [];
    }
    if (!isset($data['feedback']) || !is_array($data['feedback'])) {
        $data['feedback'] = [];
    }
    return $data;
}

function extras_write(array $data): bool {
    extras_ensure_storage();
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    return @file_put_contents(extras_file(), $json, LOCK_EX) !== false;
}

function extras_get_user(int $uid): array {
    $data = extras_read();
    $key = (string) $uid;
    $u = $data['users'][$key] ?? [];

    $premium = $u['premium'] ?? null;
    $isPremium = false;
    if (is_array($premium) && !empty($premium['active'])) {
        $exp = $premium['expires_at'] ?? null;
        if (!$exp || strtotime($exp) > time()) {
            $isPremium = true;
        }
    }

    $bookmarks = array_values(array_unique(array_map('intval', $u['bookmarks'] ?? [])));
    $prefs = [
        'notifications' => isset($u['prefs']['notifications']) ? (bool) $u['prefs']['notifications'] : true,
        'language'      => (string) ($u['prefs']['language'] ?? 'English'),
    ];

    return [
        'is_premium' => $isPremium,
        'premium'    => $isPremium ? $premium : null,
        'bookmarks'  => $bookmarks,
        'prefs'      => $prefs,
    ];
}

function extras_toggle_bookmark(int $uid, int $eventId): array {
    $data = extras_read();
    $key = (string) $uid;
    if (!isset($data['users'][$key]) || !is_array($data['users'][$key])) {
        $data['users'][$key] = [];
    }
    $bm = array_values(array_unique(array_map('intval', $data['users'][$key]['bookmarks'] ?? [])));
    if (in_array($eventId, $bm, true)) {
        $bm = array_values(array_filter($bm, function ($id) use ($eventId) {
            return $id !== $eventId;
        }));
        $added = false;
    } else {
        $bm[] = $eventId;
        $added = true;
    }
    $data['users'][$key]['bookmarks'] = $bm;
    extras_write($data);
    return ['added' => $added, 'bookmarks' => $bm];
}

function extras_set_premium(int $uid, bool $active, string $method = 'QRIS'): array {
    $data = extras_read();
    $key = (string) $uid;
    if (!isset($data['users'][$key]) || !is_array($data['users'][$key])) {
        $data['users'][$key] = [];
    }
    if ($active) {
        $now = date('Y-m-d H:i:s');
        $exp = date('Y-m-d H:i:s', strtotime('+2 months'));
        $data['users'][$key]['premium'] = [
            'active'     => true,
            'plan'       => 'Premium Member (2 Months)',
            'price'      => 500000,
            'method'     => $method,
            'started_at' => $now,
            'expires_at' => $exp,
        ];
    } else {
        $data['users'][$key]['premium'] = null;
    }
    extras_write($data);
    return extras_get_user($uid);
}

function extras_set_prefs(int $uid, array $prefs): array {
    $data = extras_read();
    $key = (string) $uid;
    if (!isset($data['users'][$key]) || !is_array($data['users'][$key])) {
        $data['users'][$key] = [];
    }
    $cur = $data['users'][$key]['prefs'] ?? ['notifications' => true, 'language' => 'English'];
    if (array_key_exists('notifications', $prefs)) {
        $cur['notifications'] = (bool) $prefs['notifications'];
    }
    if (!empty($prefs['language'])) {
        $cur['language'] = (string) $prefs['language'];
    }
    $data['users'][$key]['prefs'] = $cur;
    extras_write($data);
    return $cur;
}

function extras_add_feedback(int $uid, string $nama, string $message): array {
    $data = extras_read();
    $entry = [
        'id'         => uniqid('fb_', true),
        'id_pengguna'=> $uid,
        'nama'       => $nama,
        'message'    => $message,
        'created_at' => date('Y-m-d H:i:s'),
    ];
    array_unshift($data['feedback'], $entry);
    extras_write($data);
    return $entry;
}

function extras_all_feedback(): array {
    $data = extras_read();
    return $data['feedback'];
}
