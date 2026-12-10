<?php

namespace App\Http\Controllers;

use App\Support\ClientTokenResolver;
use Illuminate\Http\Request;
use App\Models\Product;
use App\Models\ProductPhotos;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\PersonalAccessToken;

use function PHPUnit\Framework\isEmpty;

class ProductPhotosController extends Controller
{
    public function uploadPhoto(Request $request, ClientTokenResolver $tokenResolver) : JsonResponse{
        $user = $tokenResolver->resolveUser($request, required: true)
            ?? abort(401, 'A user access token is required.');

        $validated = $request->validate([
            'product_id' => 'required|uuid|exists:products,id',
            'offer_id' => 'required|uuid|exists:offers,id',
            'upload_product_photo_token' => 'required|string',
            'image' => 'required|image|max:5120'
        ]);

        $plainTextToken = $validated['upload_product_photo_token'];

        $token = PersonalAccessToken::findToken($plainTextToken);
        

        $existedPhotos = ProductPhotos::where('product_id', $validated['product_id']);

        $product = Product::findOrFail($validated['product_id']);

        if(!$token || $token->expires_at?->isPast() || !$token->can('file:upload') || $token->tokenable != $user || !isEmpty($existedPhotos)){
            return response()->json([
                'status' => 'Failed to attach'
            ], 400);
        }

        $photo_path = $request->file('image')->store("products/{$product->id}", 'public');

        ProductPhotos::create([
            'product_id' => $product->id,
            'path' => $photo_path,
            'original_name' => $request->file('image')->getClientOriginalName(),
            'size' => $request->file('image')->getSize()
        ]);
            

        return response()->json([
            'status' => 'File is attached',
            'path' => $photo_path,
            'url' => Storage::disk('public')->url($photo_path)
        ]);
        
    }
}
