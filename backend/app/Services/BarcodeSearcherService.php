<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use App\Models\Category;

class BarcodeSearcherService{
    public function searchBarcode(string $barcode){
        $barcode = trim($barcode);
        $userAgent = "DealMap/1.0 (dealmap.support@gmail.com)";


        $fetchJson = static function (string $url) use ($userAgent): ?array {
            $ch = curl_init($url);
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_FOLLOWLOCATION => true,
                CURLOPT_TIMEOUT        => 4,
                CURLOPT_CONNECTTIMEOUT => 3,
                CURLOPT_USERAGENT      => $userAgent,
                CURLOPT_HTTPHEADER     => ['Accept: application/json'],
            ]);

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if($response == false || $httpCode != 200){
                return null;
            }

            $decoded = json_decode($response, true);
            return is_array($decoded) ? $decoded : null;
        };



        $open_facts_domains = [
            "world.openfoodfacts.org",
            "world.openproductsfacts.org",
            "world.openbeautyfacts.org",
            "world.openpetfoodfacts.org"
        ];
        $responses = [];

        foreach ($open_facts_domains as $domain) {
            $url = "https://{$domain}/api/v2/product/" . urlencode($barcode) . ".json";
            $data = $fetchJson($url);

            $responses[] = $data;

            if (($data['status'] ?? 0) === 1 && !empty($data['product'])) {
                $prod = $data['product'];

                $name    = trim((string)($prod['product_name'] ?? ''));
                $name_lt = trim((string)($prod['product_name_lt'] ?? ''));
                $name_en = trim((string)($prod['product_name_en'] ?? ''));

                $fallbackName = $name_lt ?: ($name_en ?: $name);

                if ($fallbackName !== '') {
                    return [
                        'found'   => true,
                        'product' => [
                            '_id'                   => $prod['_id'] ?? $barcode,
                            'name'                  => $fallbackName,
                            'name_lt'               => $name_lt !== '' ? $name_lt : null,
                            'name_en'               => $name_en !== '' ? $name_en : null,
                            'brands'                => $prod['brands'] ?? null,
                            'image_small_url'       => $prod['image_small_url'] ?? null,
                            'image_thumb_url'       => $prod['image_thumb_url'] ?? null,
                            'image_url'             => $prod['image_url'] ?? null,
                            'product_quantity'      => $prod['product_quantity'] ?? null,
                            'product_quantity_unit' => $prod['product_quantity_unit'] ?? null,
                            'product_type'          => $prod['product_type'] ?? $data['product_type'] ?? null,
                        ],
                    ];
                }
            }
        }
        return [
            "found" => false,
            "info" => $responses
        ];
    }
}