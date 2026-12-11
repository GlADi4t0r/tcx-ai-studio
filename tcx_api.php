<?php
/**
 * TCX AI v67 — InfinityFree All-in-One PHP Backend (Modal.com HTTP 429 Fix)
 * 1. User Accounts (Simple ID + Password + Remember Me) & Auto-Sync Storage
 * 2. Smart Zero-CORS Streaming Relay (?action=proxy) with:
 *    - In-PHP 429/503 Retry + Exponential Backoff + Jitter + Retry-After handling
 *    - Clean Connection: close (releases Modal's 1-concurrent-request lock immediately)
 *    - X-TCX-Relay & X-TCX-Upstream-Status headers to distinguish Modal 429 vs InfinityFree 429
 *
 * Upload into htdocs/ alongside index.html, styles.css, app.js, and .htaccess.
 */

@ini_set('display_errors', '0');
error_reporting(E_ALL);

$tcxOrigin = isset($_SERVER['HTTP_ORIGIN']) ? trim((string)$_SERVER['HTTP_ORIGIN']) : '';
if ($tcxOrigin !== '' && preg_match('#^https?://[A-Za-z0-9.\-]+(:\d+)?$#', $tcxOrigin)) {
    header('Access-Control-Allow-Origin: ' . $tcxOrigin);
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-TCX-Token, Authorization, Accept');
header('Access-Control-Expose-Headers: X-TCX-Relay, X-TCX-Upstream-Status, Retry-After');

if ((isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

define('TCX_GUARD', "<?php http_response_code(403); exit; ?>\n");
define('TCX_DATA_DIR', __DIR__ . DIRECTORY_SEPARATOR . 'tcx_vault_data');
define('TCX_USERS_FILE', TCX_DATA_DIR . DIRECTORY_SEPARATOR . 'users.php');
define('TCX_SESSIONS_FILE', TCX_DATA_DIR . DIRECTORY_SEPARATOR . 'sessions.php');
define('TCX_VERSION', '44.0.0-antigravity-1rpm-single-shot-pacer-quality-boost');

function send_json($status, $payload) {
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
        header('Pragma: no-cache');
        header('X-Content-Type-Options: nosniff');
        header('X-TCX-Relay: php-v67');
    }
    http_response_code((int)$status);
    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        $json = '{"error":"JSON encode failure"}';
    }
    echo $json;
    exit;
}

function ensure_storage() {
    if (!is_dir(TCX_DATA_DIR)) {
        if (!@mkdir(TCX_DATA_DIR, 0755, true) && !is_dir(TCX_DATA_DIR)) {
            send_json(500, array('error' => 'Cannot create tcx_vault_data folder in htdocs/. Check folder permissions (755).'));
        }
    }
    $htaccess = TCX_DATA_DIR . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($htaccess)) {
        $rules = "Order allow,deny\nDeny from all\n<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n";
        @file_put_contents($htaccess, $rules);
    }
    $idx = TCX_DATA_DIR . DIRECTORY_SEPARATOR . 'index.php';
    if (!file_exists($idx)) {
        @file_put_contents($idx, "<?php http_response_code(403); exit;\n");
    }
}

function read_guarded_json($path, $default = array()) {
    if (!is_file($path)) {
        return $default;
    }
    $raw = @file_get_contents($path);
    if (!is_string($raw) || $raw === '') {
        return $default;
    }
    $nlPos = strpos($raw, "\n");
    if ($nlPos === false) {
        return $default;
    }
    $decoded = json_decode(substr($raw, $nlPos + 1), true);
    return is_array($decoded) ? $decoded : $default;
}

function write_guarded_json($path, $data) {
    $encoded = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($encoded === false) {
        return false;
    }
    $payload = TCX_GUARD . $encoded;
    $tmp = $path . '.tmp_' . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, $payload) !== false) {
        if (@rename($tmp, $path)) {
            return true;
        }
        @unlink($tmp);
    }
    $fp = @fopen($path, 'c+b');
    if (!$fp) {
        return false;
    }
    @flock($fp, LOCK_EX);
    ftruncate($fp, 0);
    rewind($fp);
    $ok = fwrite($fp, $payload) !== false;
    fflush($fp);
    @flock($fp, LOCK_UN);
    fclose($fp);
    return $ok;
}

function read_request_payload() {
    if (isset($_POST['payload_b64']) && is_string($_POST['payload_b64']) && $_POST['payload_b64'] !== '') {
        $raw = base64_decode($_POST['payload_b64'], true);
        if ($raw !== false) {
            if (strlen($raw) > 16 * 1024 * 1024) {
                send_json(413, array('error' => 'Payload exceeds 16MB hosting limit.'));
            }
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }
    }

    if (!empty($_POST)) {
        $out = $_POST;
        if (isset($out['data']) && is_string($out['data'])) {
            $d = json_decode($out['data'], true);
            if (is_array($d)) {
                $out['data'] = $d;
            }
        }
        return $out;
    }

    $rawInput = @file_get_contents('php://input');
    if (is_string($rawInput) && trim($rawInput) !== '') {
        if (strlen($rawInput) > 16 * 1024 * 1024) {
            send_json(413, array('error' => 'Payload exceeds 16MB hosting limit.'));
        }
        $decoded = json_decode($rawInput, true);
        if (is_array($decoded)) {
            if (isset($decoded['payload_b64']) && is_string($decoded['payload_b64'])) {
                $inner = base64_decode($decoded['payload_b64'], true);
                if ($inner !== false) {
                    $innerDec = json_decode($inner, true);
                    if (is_array($innerDec)) {
                        return $innerDec;
                    }
                }
            }
            return $decoded;
        }
    }
    return array();
}

function extract_token($body) {
    if (!empty($body['token']) && is_string($body['token'])) {
        return trim($body['token']);
    }
    if (!empty($_POST['token']) && is_string($_POST['token'])) {
        return trim($_POST['token']);
    }
    if (!empty($_GET['token']) && is_string($_GET['token'])) {
        return trim($_GET['token']);
    }
    if (!empty($_SERVER['HTTP_X_TCX_TOKEN'])) {
        return trim((string)$_SERVER['HTTP_X_TCX_TOKEN']);
    }
    return '';
}

function user_data_file($uKey) {
    $hash = hash('sha256', 'tcx_user_' . $uKey);
    return TCX_DATA_DIR . DIRECTORY_SEPARATOR . 'u_' . substr($hash, 0, 24) . '.php';
}

function validate_username($username) {
    $len = strlen($username);
    if ($len < 3 || $len > 32) {
        return 'User ID must be 3 to 32 characters.';
    }
    if (!preg_match('/^[A-Za-z0-9_.-]+$/', $username)) {
        return 'User ID can only contain letters, numbers, _, ., or -.';
    }
    if (preg_match('/\.(php\d?|phtml?|pht|phar)$/i', $username)) {
        return 'User ID cannot end with a PHP file extension.';
    }
    return null;
}

function create_session_token($uKey, $username, $remember) {
    $now = time();
    $ttl = $remember ? (30 * 86400) : 86400;
    $token = bin2hex(random_bytes(32));
    $expiresAt = $now + $ttl;

    $sessions = read_guarded_json(TCX_SESSIONS_FILE, array());
    foreach ($sessions as $t => $info) {
        if (!is_array($info) || (isset($info['expiresAt']) ? (int)$info['expiresAt'] : 0) < $now) {
            unset($sessions[$t]);
        }
    }
    $sessions[$token] = array(
        'uKey' => $uKey,
        'username' => $username,
        'remember' => (bool)$remember,
        'createdAt' => $now,
        'expiresAt' => $expiresAt
    );
    if (!write_guarded_json(TCX_SESSIONS_FILE, $sessions)) {
        send_json(500, array('error' => 'Could not save session on hosting storage.'));
    }
    return array('token' => $token, 'expiresAt' => $expiresAt);
}

function get_session_by_token($token) {
    if ($token === '') {
        return null;
    }
    $sessions = read_guarded_json(TCX_SESSIONS_FILE, array());
    if (!isset($sessions[$token]) || !is_array($sessions[$token])) {
        return null;
    }
    $sess = $sessions[$token];
    if ((isset($sess['expiresAt']) ? (int)$sess['expiresAt'] : 0) < time()) {
        return null;
    }
    return $sess;
}

function load_user_bundle($uKey) {
    $saved = read_guarded_json(user_data_file($uKey), array());
    return array(
        'data' => (isset($saved['data']) && is_array($saved['data'])) ? $saved['data'] : null,
        'updatedAt' => isset($saved['updatedAt']) ? (int)$saved['updatedAt'] : 0
    );
}

function save_user_bundle($uKey, $data) {
    $nowMs = (int)round(microtime(true) * 1000);
    $ok = write_guarded_json(user_data_file($uKey), array(
        'data' => $data,
        'updatedAt' => $nowMs
    ));
    if (!$ok) {
        send_json(500, array('error' => 'Failed to save your data in tcx_vault_data/ on InfinityFree.'));
    }
    return $nowMs;
}

// ============================================================================
// ZERO-CORS SERVER-SIDE RELAY WITH IN-PHP 429/503 BACKOFF & DIAGNOSTIC HEADERS
// ============================================================================

function is_safe_public_url($url) {
    if (!is_string($url) || $url === '') {
        return false;
    }
    $parts = @parse_url($url);
    if (!is_array($parts)) {
        return false;
    }
    $scheme = strtolower(isset($parts['scheme']) ? $parts['scheme'] : '');
    if ($scheme !== 'https' && $scheme !== 'http') {
        return false;
    }
    $host = strtolower(isset($parts['host']) ? $parts['host'] : '');
    if ($host === '' || $host === 'localhost' || substr($host, -6) === '.local') {
        return false;
    }
    if (isset($parts['port']) && !in_array((int)$parts['port'], array(80, 443), true)) {
        return false;
    }
    if (in_array($host, array('metadata.google.internal', '169.254.169.254', '0.0.0.0', '[::1]', '::1'), true)) {
        return false;
    }
    if (filter_var($host, FILTER_VALIDATE_IP)) {
        if (!filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
            return false;
        }
        return true;
    }
    // Resolve hostname to verify it never points to localhost / private RFC1918 / link-local IPs
    $ips = @gethostbynamel($host);
    if (is_array($ips) && !empty($ips)) {
        foreach ($ips as $ip) {
            if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
                return false;
            }
        }
    }
    return true;
}

function is_authorized_proxy_caller($body) {
    // Allow valid signed-in TCX session tokens from any configured frontend
    $tok = extract_token($body);
    if ($tok !== '' && get_session_by_token($tok) !== null) {
        return true;
    }
    // Enforce same-origin host match so external sites cannot abuse your InfinityFree proxy quota
    $selfHost = strtolower(preg_replace('/:\d+$/', '', (string)(isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '')));
    if ($selfHost === '') {
        return true;
    }
    $origin = isset($_SERVER['HTTP_ORIGIN']) ? trim((string)$_SERVER['HTTP_ORIGIN']) : '';
    $referer = isset($_SERVER['HTTP_REFERER']) ? trim((string)$_SERVER['HTTP_REFERER']) : '';
    if ($origin !== '') {
        $origHost = strtolower((string)parse_url($origin, PHP_URL_HOST));
        return ($origHost === $selfHost);
    }
    if ($referer !== '') {
        $refHost = strtolower((string)parse_url($referer, PHP_URL_HOST));
        return ($refHost === $selfHost);
    }
    // Direct non-browser curl/bot hits without Origin/Referer/token are blocked
    $secSite = strtolower((string)(isset($_SERVER['HTTP_SEC_FETCH_SITE']) ? $_SERVER['HTTP_SEC_FETCH_SITE'] : ''));
    return ($secSite === 'same-origin');
}

function parse_retry_after_seconds($rawVal) {
    $val = trim((string)$rawVal);
    if ($val === '') {
        return 0;
    }
    if (is_numeric($val)) {
        return max(1, min(12, (int)ceil((float)$val)));
    }
    $ts = @strtotime($val);
    if ($ts !== false) {
        $diff = $ts - time();
        if ($diff > 0) {
            return max(1, min(12, (int)$diff));
        }
    }
    return 0;
}

function handle_api_proxy($body) {
    @set_time_limit(0);
    $reqStart = microtime(true);
    if (!is_authorized_proxy_caller($body)) {
        send_json(403, array('error' => 'Proxy restricted to same-origin TCX AI requests or signed-in sessions.'));
    }

    $targetUrl = trim((string)(isset($body['url']) ? $body['url'] : (isset($_GET['url']) ? $_GET['url'] : '')));
    if (!is_safe_public_url($targetUrl)) {
        send_json(400, array('error' => 'Invalid or blocked proxy target URL. Only public HTTP/HTTPS API endpoints on ports 80/443 are allowed.'));
    }

    $method = strtoupper(trim((string)(isset($body['method']) ? $body['method'] : 'POST')));
    if (!in_array($method, array('GET', 'POST', 'PUT', 'DELETE'), true)) {
        $method = 'POST';
    }

    $rawHeaders = (isset($body['headers']) && is_array($body['headers'])) ? $body['headers'] : array();
    $forwardHeaders = array(
        'Expect:',
        'Connection: close'
    );
    $hasUserAgent = false;
    foreach ($rawHeaders as $k => $v) {
        $kl = strtolower(trim((string)$k));
        if ($kl === '' || in_array($kl, array('host', 'content-length', 'origin', 'referer', 'cookie', 'connection', 'accept-encoding'), true)) {
            continue;
        }
        if ($kl === 'user-agent') {
            $hasUserAgent = true;
        }
        $cleanVal = str_replace(array("\r", "\n"), '', (string)$v);
        $forwardHeaders[] = trim((string)$k) . ': ' . $cleanVal;
    }
    if (!$hasUserAgent) {
        // Standard SDK-like User-Agent prevents edge WAF 429 throttling
        $forwardHeaders[] = 'User-Agent: OpenAI/JS 4.85.0';
    }

    $payloadBody = null;
    if (isset($body['body'])) {
        if (is_string($body['body'])) {
            $payloadBody = $body['body'];
        } elseif (is_array($body['body'])) {
            $payloadBody = json_encode($body['body'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
    }

    $wantStream = !empty($body['stream']);

    if (!function_exists('curl_init')) {
        $ctxOpts = array(
            'http' => array(
                'method' => $method,
                'header' => implode("\r\n", $forwardHeaders),
                'content' => ($method !== 'GET' && $payloadBody !== null) ? $payloadBody : '',
                'ignore_errors' => true,
                'timeout' => 45
            ),
            'ssl' => array('verify_peer' => false, 'verify_peer_name' => false)
        );
        $resp = @file_get_contents($targetUrl, false, stream_context_create($ctxOpts));
        if ($resp === false) {
            send_json(502, array('error' => 'PHP relay failed to connect to upstream API (cURL unavailable).'));
        }
        $statusCode = 200;
        if (isset($http_response_header) && is_array($http_response_header) && isset($http_response_header[0])) {
            if (preg_match('/HTTP\/\S+\s+(\d{3})/', $http_response_header[0], $m)) {
                $statusCode = (int)$m[1];
            }
        }
        header('Content-Type: application/json; charset=utf-8');
        header('X-TCX-Relay: php-v67');
        header('X-TCX-Upstream-Status: ' . $statusCode);
        http_response_code($statusCode);
        echo $resp;
        exit;
    }

    $runCurl = function ($verifySsl, $allowStreamFlush) use ($targetUrl, $method, $forwardHeaders, $payloadBody, $wantStream, $reqStart) {
        $ch = curl_init($targetUrl);
        $upstreamStatus = 200;
        $upstreamContentType = 'application/json; charset=utf-8';
        $retryAfterRaw = '';
        $headersFlushed = false;
        $capturedErrorBody = '';

        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $forwardHeaders);
        curl_setopt($ch, CURLOPT_HTTP_VERSION, CURL_HTTP_VERSION_1_1);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        curl_setopt($ch, CURLOPT_MAXREDIRS, 5);
        $elapsedNow = microtime(true) - $reqStart;
        $maxBudget = $wantStream ? 115 : 55;
        $remainingSec = (int)max(15, min($maxBudget, ($maxBudget + 5) - $elapsedNow));
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, min(18, $remainingSec));
        curl_setopt($ch, CURLOPT_TIMEOUT, $remainingSec);
        if ($wantStream) {
            curl_setopt($ch, CURLOPT_LOW_SPEED_LIMIT, 1);
            curl_setopt($ch, CURLOPT_LOW_SPEED_TIME, 48);
        }
        curl_setopt($ch, CURLOPT_FORBID_REUSE, true);
        curl_setopt($ch, CURLOPT_FRESH_CONNECT, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, $verifySsl);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, $verifySsl ? 2 : 0);

        if ($method !== 'GET' && $payloadBody !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, $payloadBody);
        }

        $headerFn = function ($curl, $headerLine) use (&$upstreamStatus, &$upstreamContentType, &$retryAfterRaw) {
            $len = strlen($headerLine);
            if (preg_match('/^HTTP\/\S+\s+(\d{3})/i', $headerLine, $m)) {
                $upstreamStatus = (int)$m[1];
            } elseif (stripos($headerLine, 'Content-Type:') === 0) {
                $upstreamContentType = trim(substr($headerLine, 13));
            } elseif (stripos($headerLine, 'Retry-After:') === 0) {
                $retryAfterRaw = trim(substr($headerLine, 12));
            }
            return $len;
        };
        curl_setopt($ch, CURLOPT_HEADERFUNCTION, $headerFn);

        if ($wantStream && $allowStreamFlush) {
            while (ob_get_level() > 0) {
                @ob_end_clean();
            }
            @ini_set('zlib.output_compression', '0');

            // Key improvement: DO NOT flush 429 or 503 error bodies immediately!
            // Buffer them instead so PHP can automatically backoff & retry inside ONE request!
            curl_setopt($ch, CURLOPT_WRITEFUNCTION, function ($curl, $chunk) use (&$headersFlushed, &$upstreamStatus, &$upstreamContentType, &$retryAfterRaw, &$capturedErrorBody) {
                if ($upstreamStatus === 429 || $upstreamStatus === 502 || $upstreamStatus === 503 || $upstreamStatus === 504) {
                    if (strlen($capturedErrorBody) < 16384) {
                        $capturedErrorBody .= $chunk;
                    }
                    return strlen($chunk);
                }
                if (!$headersFlushed) {
                    $headersFlushed = true;
                    http_response_code($upstreamStatus);
                    header('Content-Type: ' . preg_replace('/[\r\n].*$/s', '', (string)$upstreamContentType));
                    header('Cache-Control: no-cache, no-store');
                    header('X-Accel-Buffering: no');
                    header('X-TCX-Relay: php-v67');
                    header('X-TCX-Upstream-Status: ' . $upstreamStatus);
                    if ($retryAfterRaw !== '') {
                        header('Retry-After: ' . preg_replace('/[\r\n].*$/s', '', (string)$retryAfterRaw));
                    }
                }
                echo $chunk;
                if (function_exists('flush')) {
                    @flush();
                }
                return strlen($chunk);
            });

            $ok = curl_exec($ch);
            $errno = curl_errno($ch);
            $errstr = curl_error($ch);
            $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
            if ($code > 0) {
                $upstreamStatus = $code;
            }
            curl_close($ch);
            return array(
                'ok' => $ok !== false,
                'errno' => $errno,
                'error' => $errstr,
                'flushed' => $headersFlushed,
                'status' => $upstreamStatus,
                'contentType' => $upstreamContentType,
                'retryAfter' => $retryAfterRaw,
                'body' => $capturedErrorBody
            );
        }

        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $respBody = curl_exec($ch);
        $errno = curl_errno($ch);
        $errstr = curl_error($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        if ($code > 0) {
            $upstreamStatus = $code;
        }
        curl_close($ch);

        return array(
            'ok' => $respBody !== false,
            'errno' => $errno,
            'error' => $errstr,
            'flushed' => false,
            'status' => $upstreamStatus,
            'contentType' => $upstreamContentType,
            'retryAfter' => $retryAfterRaw,
            'body' => is_string($respBody) ? $respBody : ''
        );
    };

    $verifySsl = true;
    $maxRetries = 3;
    $attempt = 0;
    $res = null;

    while (true) {
        $res = $runCurl($verifySsl, true);

        // SSL CA bundle fallback on InfinityFree
        if (!$res['ok'] && !$res['flushed'] && $verifySsl && in_array($res['errno'], array(60, 77, 51, 35), true)) {
            $verifySsl = false;
            $res = $runCurl(false, true);
        }

        if ($res['flushed']) {
            exit;
        }

        // Retry transient cURL network drops / timeouts on InfinityFree shared hosting
        if (!$res['ok'] && !$res['flushed'] && in_array((int)$res['errno'], array(7, 28, 35, 52, 56, 92), true) && $attempt < 2) {
            $elapsed = microtime(true) - $reqStart;
            if ($elapsed < 28.0) {
                $attempt++;
                usleep((int)(1200000 + mt_rand(200, 700) * 1000));
                continue;
            }
        }

        // Skip retrying billing/credit 429s OR long per-minute 1-RPM cooldowns inside PHP!
        // Returning long 429s immediately lets the browser show an exact live countdown without hammering the API.
        $bodyStr429 = (string)$res['body'];
        $isBilling429 = ($res['status'] === 429) && preg_match('/plan credits|payment method|spend limit|insufficient_quota|billing|balance|per day|daily limit/i', $bodyStr429);
        $raCheckSec = parse_retry_after_seconds($res['retryAfter']);
        $bodyRetrySec = 0;
        if ($res['status'] === 429 && preg_match('/(?:retry|try again|wait)[^0-9]{0,20}(\d+)\s*(?:s|sec|seconds?)/i', $bodyStr429, $rm)) {
            $bodyRetrySec = (int)$rm[1];
        }
        $isLongRpmCooldown = ($res['status'] === 429) && (
            $raCheckSec > 8 ||
            $bodyRetrySec > 8 ||
            preg_match('/every\s+\d+\s*min|per\s+minute|1\s*request\(s\)/i', $bodyStr429)
        );

        // If upstream returned transient short 429/502/503/504, retry in-PHP with backoff + jitter
        $isRetryableHttp = in_array((int)$res['status'], array(429, 502, 503), true);
        if ($res['ok'] && !$isBilling429 && !$isLongRpmCooldown && $isRetryableHttp && $attempt < $maxRetries) {
            $elapsed = microtime(true) - $reqStart;
            if ($elapsed < 34.0) {
                $attempt++;
                $raSec = parse_retry_after_seconds($res['retryAfter']);
                $baseDelay = ($raSec > 0) ? $raSec : (1.5 * pow(1.8, $attempt - 1));
                $jitterMs = mt_rand(250, 900);
                $sleepUs = (int)min(8000000, ($baseDelay * 1000000) + ($jitterMs * 1000));
                usleep($sleepUs);
                continue;
            }
        }
        break;
    }

    if (!$res['ok']) {
        $host = parse_url($targetUrl, PHP_URL_HOST);
        send_json(502, array(
            'error' => array(
                'message' => 'InfinityFree PHP Relay could not reach ' . ($host ?: $targetUrl) . ' (cURL #' . $res['errno'] . ': ' . $res['error'] . '). Tip: Deploy the included modal-cors-worker.js free on Cloudflare Workers and paste it into Settings -> PC Bridge / NIM -> Custom CORS Relay URL to bypass InfinityFree timeouts.',
                'source' => 'php_relay_curl_error',
                'errno' => $res['errno']
            )
        ));
    }

    $finalStatus = $res['status'] > 0 ? $res['status'] : 200;
    header('X-TCX-Relay: php-v67');
    header('X-TCX-Upstream-Status: ' . $finalStatus);
    if ($res['retryAfter'] !== '') {
        header('Retry-After: ' . preg_replace('/[\r\n].*$/s', '', (string)$res['retryAfter']));
    }

    // If upstream returned 429/502/503/504 with empty or HTML body (nginx/cloudflare gateway page), wrap into clean JSON diagnostic
    $trimmedBody = trim((string)$res['body']);
    $isHtmlGatewayPage = ($trimmedBody === '' || stripos($trimmedBody, '<html') !== false || stripos($trimmedBody, '<!doctype') !== false);
    if (in_array($finalStatus, array(429, 502, 503, 504), true) && $isHtmlGatewayPage) {
        $host = parse_url($targetUrl, PHP_URL_HOST);
        send_json($finalStatus, array(
            'error' => array(
                'message' => 'Upstream (' . $host . ') returned HTTP ' . $finalStatus . ' after ' . ($attempt + 1) . ' attempt(s). The upstream model gateway is overloaded or timed out. Retry in a few seconds, lower Max Output Tokens, or use a Cloudflare Worker relay.',
                'source' => 'upstream_via_php_relay',
                'upstream_status' => $finalStatus,
                'retry_after' => $res['retryAfter']
            )
        ));
    }

    http_response_code($finalStatus);
    header('Content-Type: ' . preg_replace('/[\r\n].*$/s', '', (string)($res['contentType'] ?: 'application/json; charset=utf-8')));
    header('Cache-Control: no-store');
    echo $res['body'];
    exit;
}

// ============================================================================
// ROUTE DISPATCHER
// ============================================================================

$body = read_request_payload();
$action = strtolower(trim((string)(
    isset($_GET['action']) ? $_GET['action'] : (isset($_POST['action']) ? $_POST['action'] : (isset($body['action']) ? $body['action'] : 'health'))
)));

if ($action === 'proxy') {
    handle_api_proxy($body);
}

ensure_storage();

if ($action === 'health') {
    $writable = is_writable(TCX_DATA_DIR);
    send_json(200, array(
        'ok' => $writable,
        'tcx_server' => true,
        'auth_enabled' => $writable,
        'proxy_enabled' => function_exists('curl_init'),
        'mode' => 'php',
        'version' => TCX_VERSION,
        'php' => PHP_VERSION,
        'storage' => 'infinityfree-php-vault'
    ));
}

if ($action === 'register') {
    $username = trim((string)(isset($body['username']) ? $body['username'] : ''));
    $password = (string)(isset($body['password']) ? $body['password'] : '');
    $remember = !isset($body['remember']) || (bool)$body['remember'];
    $initialData = (isset($body['initialData']) && is_array($body['initialData'])) ? $body['initialData'] : null;

    $err = validate_username($username);
    if ($err !== null) {
        send_json(400, array('error' => $err));
    }
    if (strlen($password) < 4) {
        send_json(400, array('error' => 'Password must be at least 4 characters.'));
    }

    $uKey = strtolower($username);
    $users = read_guarded_json(TCX_USERS_FILE, array());
    if (isset($users[$uKey])) {
        send_json(409, array('error' => 'User ID "' . $username . '" is already registered. Please sign in instead.'));
    }

    $now = time();
    $users[$uKey] = array(
        'username' => $username,
        'hash' => password_hash($password, PASSWORD_DEFAULT),
        'createdAt' => $now,
        'lastLogin' => $now
    );
    if (!write_guarded_json(TCX_USERS_FILE, $users)) {
        send_json(500, array('error' => 'Could not write user account to tcx_vault_data/.'));
    }

    $updatedAt = 0;
    if ($initialData !== null) {
        $updatedAt = save_user_bundle($uKey, $initialData);
    }

    $sess = create_session_token($uKey, $username, $remember);
    send_json(200, array(
        'ok' => true,
        'token' => $sess['token'],
        'expiresAt' => $sess['expiresAt'],
        'user' => array('username' => $username, 'remember' => $remember),
        'data' => $initialData,
        'updatedAt' => $updatedAt
    ));
}

if ($action === 'login') {
    $username = trim((string)(isset($body['username']) ? $body['username'] : ''));
    $password = (string)(isset($body['password']) ? $body['password'] : '');
    $remember = !isset($body['remember']) || (bool)$body['remember'];

    if ($username === '' || $password === '') {
        send_json(400, array('error' => 'Enter both User ID and Password.'));
    }

    $uKey = strtolower($username);
    $users = read_guarded_json(TCX_USERS_FILE, array());
    if (!isset($users[$uKey]) || !is_array($users[$uKey])) {
        send_json(401, array('error' => 'Invalid User ID or Password.'));
    }
    $user = $users[$uKey];
    if (!password_verify($password, (string)(isset($user['hash']) ? $user['hash'] : ''))) {
        send_json(401, array('error' => 'Invalid User ID or Password.'));
    }

    $users[$uKey]['lastLogin'] = time();
    @write_guarded_json(TCX_USERS_FILE, $users);

    $displayName = (string)(isset($user['username']) ? $user['username'] : $username);
    $sess = create_session_token($uKey, $displayName, $remember);
    $bundle = load_user_bundle($uKey);

    send_json(200, array(
        'ok' => true,
        'token' => $sess['token'],
        'expiresAt' => $sess['expiresAt'],
        'user' => array('username' => $displayName, 'remember' => $remember),
        'data' => $bundle['data'],
        'updatedAt' => $bundle['updatedAt']
    ));
}

if ($action === 'logout') {
    $token = extract_token($body);
    if ($token !== '') {
        $sessions = read_guarded_json(TCX_SESSIONS_FILE, array());
        if (isset($sessions[$token])) {
            unset($sessions[$token]);
            @write_guarded_json(TCX_SESSIONS_FILE, $sessions);
        }
    }
    send_json(200, array('ok' => true));
}

// ---- AUTHENTICATED ROUTES ----
$token = extract_token($body);
$session = get_session_by_token($token);
if ($session === null) {
    send_json(401, array('error' => 'Session expired or not signed in.'));
}

$uKey = (string)$session['uKey'];
$displayName = (string)$session['username'];

if ($action === 'me') {
    $bundle = load_user_bundle($uKey);
    send_json(200, array(
        'ok' => true,
        'user' => array(
            'username' => $displayName,
            'remember' => isset($session['remember']) ? (bool)$session['remember'] : true
        ),
        'data' => $bundle['data'],
        'updatedAt' => $bundle['updatedAt']
    ));
}

if ($action === 'sync_get') {
    $bundle = load_user_bundle($uKey);
    send_json(200, array(
        'ok' => true,
        'username' => $displayName,
        'data' => $bundle['data'],
        'updatedAt' => $bundle['updatedAt']
    ));
}

if ($action === 'sync' || $action === 'sync_set') {
    if (!isset($body['data']) || !is_array($body['data'])) {
        send_json(400, array('error' => 'Missing data object in sync request.'));
    }
    $updatedAt = save_user_bundle($uKey, $body['data']);
    send_json(200, array(
        'ok' => true,
        'username' => $displayName,
        'updatedAt' => $updatedAt
    ));
}

if ($action === 'change_password') {
    $oldPw = (string)(isset($body['oldPassword']) ? $body['oldPassword'] : '');
    $newPw = (string)(isset($body['newPassword']) ? $body['newPassword'] : '');
    if (strlen($newPw) < 4) {
        send_json(400, array('error' => 'New password must be at least 4 characters.'));
    }

    $users = read_guarded_json(TCX_USERS_FILE, array());
    if (!isset($users[$uKey]) || !password_verify($oldPw, (string)(isset($users[$uKey]['hash']) ? $users[$uKey]['hash'] : ''))) {
        send_json(401, array('error' => 'Current password is incorrect.'));
    }
    $users[$uKey]['hash'] = password_hash($newPw, PASSWORD_DEFAULT);
    if (!write_guarded_json(TCX_USERS_FILE, $users)) {
        send_json(500, array('error' => 'Could not update password file.'));
    }
    // Revoke every other active session for this user (keep current session alive)
    $sessions = read_guarded_json(TCX_SESSIONS_FILE, array());
    $sessionsChanged = false;
    foreach ($sessions as $t => $info) {
        if ($t === $token) { continue; }
        if (is_array($info) && isset($info['uKey']) && (string)$info['uKey'] === $uKey) {
            unset($sessions[$t]);
            $sessionsChanged = true;
        }
    }
    if ($sessionsChanged) {
        @write_guarded_json(TCX_SESSIONS_FILE, $sessions);
    }
    send_json(200, array('ok' => true, 'message' => 'Password updated cleanly. Other devices signed out.'));
}

send_json(404, array('error' => 'Unknown API action: ' . $action));
