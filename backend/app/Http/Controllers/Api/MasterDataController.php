<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\District;
use App\Models\Taluka;
use App\Models\Category;
use App\Models\Setting;
use Illuminate\Http\Request;

class MasterDataController extends Controller
{
    /**
     * List all 36 Maharashtra Districts
     */
    public function districts()
    {
        $districts = District::where('is_active', true)
            ->withCount('talukas')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'count' => $districts->count(),
            'data' => $districts,
        ]);
    }

    /**
     * List Talukas for a specific District
     */
    public function talukas($districtId)
    {
        $district = District::findOrFail($districtId);

        $talukas = Taluka::where('district_id', $districtId)
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'district' => [
                'id' => $district->id,
                'name' => $district->name,
                'marathi_name' => $district->marathi_name,
            ],
            'count' => $talukas->count(),
            'data' => $talukas,
        ]);
    }

    /**
     * List Categories, Subcategories, and Skills
     */
    public function categories(Request $request)
    {
        $query = Category::where('is_active', true)
            ->orderBy('display_order');

        if ($request->boolean('include_subcategories', true)) {
            $query->with(['subcategories' => function ($q) {
                $q->where('is_active', true)->with(['skills' => function ($sq) {
                    $sq->where('is_active', true);
                }]);
            }]);
        }

        if ($request->boolean('include_skills')) {
            $query->with(['skills' => function ($q) {
                $q->where('is_active', true);
            }]);
        }

        $categories = $query->get();

        return response()->json([
            'success' => true,
            'count' => $categories->count(),
            'data' => $categories,
        ]);
    }

    /**
     * System Settings
     */
    public function settings()
    {
        $settings = Setting::all()->pluck('value', 'key');

        return response()->json([
            'success' => true,
            'data' => $settings,
        ]);
    }
}
