<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\UserFavorites;
use App\Support\ClientTokenResolver;


class FavoritesController extends Controller
{

    /**
     * List all favorites of user
     */

    public function index(Request $request, ClientTokenResolver $tokenResolver): JsonResponse{
        $user = $tokenResolver->resolveUser($request, required: true)
            ?? abort(401, 'A user access token is required.');

        $userId = $user->id;
        $favorites = UserFavorites::query()
            ->where('user_id', $userId)
            ->with(['offer' => function (BelongsTo $query) use ($userId): void {
                $query->with([
                    'product:id,name,unit,category_id',
                    'product.category:id,name',
                    'store:id,name,brand,address,city',
                    'votes' => fn (HasMany $votes) => $votes
                        ->where('user_id', $userId)
                        ->select(['offer_id', 'user_id', 'vote', 'created_at']),
                ])->withCount([
                    'votes as works_votes' => fn (Builder $votes) => $votes
                        ->where('vote', 'works'),
                    'votes as expired_votes' => fn (Builder $votes) => $votes
                        ->where('vote', 'expired'),
                ]);
            }])
            ->get()
            ->map(function (UserFavorites $favorite): array {
                $offer = $favorite->offer;
                $vote = $offer->votes->first();

                return [
                    'id' => $offer->id,
                    'title' => $offer->title,
                    'description' => $offer->description,
                    'discounted_price' => $offer->discounted_price,
                    'discount_percent' => $offer->discount_percent,
                    'original_price' => $offer->original_price,
                    'starts_at' => $offer->starts_at,
                    'expires_at' => $offer->expires_at,
                    'created_at' => $offer->created_at,
                    'product_name' => $offer->product->name,
                    'category_name' => $offer->product->category?->name,
                    'product_unit' => $offer->product->unit,
                    'store_id' => $offer->store_id,
                    'store_name' => $offer->store->name,
                    'store_brand' => $offer->store->brand,
                    'store_address' => $offer->store->address,
                    'store_city' => $offer->store->city,
                    'works_votes' => $offer->works_votes,
                    'expired_votes' => $offer->expired_votes,
                    'my_vote' => $vote === null ? null : [
                        'offer_id' => $vote->offer_id,
                        'vote' => $vote->vote,
                        'created_at' => $vote->created_at,
                    ],
                ];
            });

        return response()->json([
            'favorites' => $favorites
        ]);
    }

    /**
     * Store new favorite
     */

    public function store(Request $request, ClientTokenResolver $tokenResolver): JsonResponse{
        $user = $tokenResolver->resolveUser($request, required: true)
            ?? abort(401, 'A user access token is required.');

        $request->validate([
            'offer_id' => 'required|uuid|exists:offers,id'
        ]);
        $new_favorite = [
            'user_id' => $user->id,
            'offer_id' => $request['offer_id']
        ];

        UserFavorites::firstOrCreate($new_favorite);

        $favorites = UserFavorites::where('user_id', $user->id)->get();

        return response()->json([
            'status' => 'Successfully saved',
            'favorites' => $favorites
        ]);

    }

    /**
     * Delete favorite
     */

    public function delete(Request $request, ClientTokenResolver $tokenResolver) : JsonResponse{
        $user = $tokenResolver->resolveUser($request, required: true)
            ?? abort(401, 'A user access token is required.');
        
        $request->validate([
            'offer_id' => 'required|uuid|exists:offers,id'
        ]);

        UserFavorites::where('user_id', $user->id)
            ->where('offer_id', $request['offer_id'])
            ->delete();

        $favorites = UserFavorites::where('user_id', $user->id)->get();
        
        return response()->json([
            'status' => 'Deleted',
            'favorites' => $favorites
        ]);
    }
}
