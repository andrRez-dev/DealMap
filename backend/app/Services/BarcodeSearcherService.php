<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use App\Models\Category;

class BarcodeSearcherService{
    public function searchBarcode(string $barcode){
        $apiKey = config('services.gemini.key');

        $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key={$apiKey}";

        $categories = Category::all();
        $categories_list = [];

        foreach ($categories as $category){
            $categories_list[] = [
                'id' => $category->id,
                'name' => $category->name];
        }

        $categoriesJson = json_encode($categories_list, JSON_UNESCAPED_UNICODE);

        $response = Http::post($url, [
            'contents' => [
                [
                    'parts' => [
                        [
                            'text' => "Search the web for the exact product with EAN-13 barcode \"{$barcode}\" (check Lithuanian and European retail databases like Barbora, Rimi, Open Food Facts if prefix is 477). "
                                    . "Return ONLY a valid raw JSON object without markdown formatting (no ```json blocks) with these exact fields:\n"
                                    . "- \"found\": boolean (true if product is identified, false otherwise)\n"
                                    . "- \"name\": string (product name in Lithuanian or original language with volume/weight, or null)\n"
                                    . "- \"unit\": string (strictly one of: \"l\", \"vnt\", \"kg\")\n"
                                    . "- \"category_id\": integer or null (best matching ID from this list: {$categoriesJson})\n"
                                    . "Do not invent products if nothing is found."
                        ]
                    ]
                ]
            ],
            'tools' => [
                [
                    'google_search' => new \stdClass()
                ]
            ],
            // Обратите внимание: здесь НЕТ response_schema, чтобы не ломать google_search
            'generationConfig' => [
                'temperature' => 0.1, // Минимум фантазии, максимум точности
            ],
        ]);

        if ($response->failed()){
            throw new \RuntimeException('Ошибка Gemini API: ' . $response->body());
        }

        $rawText = $response->json('candidates.0.content.parts.0.text') ?? '';

        // Убираем возможную markdown-обертку ```json и ```
        $cleanJson = preg_replace('/^```(?:json)?\s*|\s*```$/m', '', trim($rawText));

        return json_decode($cleanJson, true);
    }
}