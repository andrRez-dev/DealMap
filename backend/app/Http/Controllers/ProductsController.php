<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Support\ClientTokenResolver;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;
use App\Services\BarcodeSearcherService;
use Dedoc\Scramble\Attributes\Response;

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
     * 
     * @response array{
     *   found: bool,
     *   product: array{
     *     _id: string|null,
     *     name_en: string|null, 
     *     name_lt: string|null, 
     *     image_url: string|null, 
     *     product_quantity: float|int|null, 
     *     product_quantity_unit: string|null, // For now, don`t touch. Should be converted to units, which we have in database
     *     product_type: 'food'|'beauty'|'petfood'|'product'|null 
     *   }|null
     * }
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
                'found' => true,
                'id' => $localResult->id,
                'name_en' => $localResult->name
            ]);
        }

        $barcodeInfo = $searcher->searchBarcode($validated['br']);

        $isFound = filter_var($barcodeInfo['found'] ?? false, FILTER_VALIDATE_BOOLEAN);

        if (!is_array($barcodeInfo) || !$isFound) {
            return response()->json([
                'found'   => false,
            ], 404);
        }

        return response()->json([
            'found'       => true,
            'id' => null,
            'barcode' => $barcodeInfo['product']['_id'] ?? null,
            'name_en' => $barcodeInfo['product']['name_en'] ?? null,
            'name_lt' => $barcodeInfo['product']['name_lt'] ?? null,
            'brand' => $barcodeInfo['product']['brands'] ?? null,
            'images' => [
                'image_small_url' => $barcodeInfo['product']['image_small_url'] ?? null,
                'image_thumb_url' => $barcodeInfo['product']['image_thumb_url'] ?? null,
                'image_url' => $barcodeInfo['product']['image_url'] ?? null,
            ],
            'product_quantity' => $barcodeInfo['product']['product_quantity'] ?? null,
            'product_quantity_unit' => $barcodeInfo['product']['product_quantity_unit'] ?? null,
            'category_id' => 
                   match ($barcodeInfo['product']['product_type'] ?? null) {
                    'food'    => '1',
                    'beauty'  => '6',
                    'petfood' => '13',
                    default   => null,
                }
        ]);
    }
}