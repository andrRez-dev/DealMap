<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Support\ClientTokenResolver;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;
use App\Services\BarcodeSearcherService;

class ProductsController extends Controller
{
    /**
    *Searching product by first letters
    */
    public function search(Request $request, ClientTokenResolver $tokenResolver): JsonResponse{
        $tokenResolver->resolveUser($request, required: true)
            ?? abort(401, 'A user access token is required.');

        $validated = $request->validate([
            'q' => 'required|string|min:2|max:100'
        ]);

        $query = $validated['q'];

        $words = array_filter(preg_split('/\s+/', trim($query)));

        $products = Product::query()
            ->select([
                'id',
                'name',
                'category_id',
                'unit',
            ])
            ->where(function ($builder) use ($words) {
                foreach ($words as $word) {
                    $builder
                        ->where('name', 'ilike', '%' . $word . '%');   
                }
            })
            ->orderBy('name')
            ->limit(10)
            ->get();

        return response()->json([
            "products" => $products
        ], 200);
    }


    /**
     * Searching by barcode
     */

    public function searchByBarcode(Request $request, ClientTokenResolver $tokenResolver, BarcodeSearcherService $searcher) : JsonResponse{
        $tokenResolver->resolveUser($request, required: true)
            ?? abort(401, 'A user access token is required.');

        $validated = $request->validate([
            'br' => ['required', Rule::string()->min(8)->max(13)]
        ]);

        $localResult = Product::where('barcode', $validated['br'])->first();

        if($localResult){
            return response()->json([
                'found' => [
                    'status' => true,
                    'locally' => true,
                ],
                'id' => $localResult->id,
                'name' => $localResult->name
            ]);
        }

        $geminiResult = $searcher->searchBarcode($validated['br']);

        $isFound = filter_var($geminiResult['found'] ?? false, FILTER_VALIDATE_BOOLEAN);

        if (!is_array($geminiResult) || !$isFound) {
            return response()->json([
                'found'   => false,
                'locally' => false,
            ], 404);
        }

        return response()->json([
            'found'       => true,
            'locally'     => false,
            'name'        => $geminiResult['name'] ?? null,
            'unit'        => $geminiResult['unit'] ?? 'vnt',
            'category_id' => isset($geminiResult['category_id']) ? (int) $geminiResult['category_id'] : null,
        ]);
    }
}