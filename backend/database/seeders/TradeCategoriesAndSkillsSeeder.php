<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class TradeCategoriesAndSkillsSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        $categories = [
            [
                'name' => 'Construction & Masonry',
                'marathi_name' => 'बांधकाम व गवंडी काम',
                'slug' => 'construction-masonry',
                'icon' => 'Building',
                'display_order' => 1,
                'subcategories' => [
                    [
                        'name' => 'Masonry & Plaster',
                        'marathi_name' => 'वीटकाम आणि प्लास्टर',
                        'slug' => 'masonry-plaster',
                        'skills' => [
                            ['name' => 'Brick Laying', 'marathi_name' => 'वीट बांधकाम'],
                            ['name' => 'Internal & External Plaster', 'marathi_name' => 'आतील व बाहेरील प्लास्टर'],
                            ['name' => 'Stone Masonry', 'marathi_name' => 'दगडी बांधकाम'],
                        ]
                    ],
                    [
                        'name' => 'Tile & Marble Fitting',
                        'marathi_name' => 'टाईल्स व मार्बल फिटिंग',
                        'slug' => 'tile-marble',
                        'skills' => [
                            ['name' => 'Floor Tile Fitting', 'marathi_name' => 'फ्लोअर टाईल्स बसवणे'],
                            ['name' => 'Wall Tile & Kitchen Platform', 'marathi_name' => 'वॉल टाईल्स व किचन ओटा'],
                            ['name' => 'Granite & Marble Polishing', 'marathi_name' => 'ग्रेनाईट व मार्बल पॉलिश'],
                        ]
                    ],
                    [
                        'name' => 'RCC & Shuttering',
                        'marathi_name' => 'आरसीसी व शटरिंग',
                        'slug' => 'rcc-shuttering',
                        'skills' => [
                            ['name' => 'Centering & Shuttering', 'marathi_name' => 'सेंटरिंग व शटरिंग'],
                            ['name' => 'Bar Bending (Steel Binding)', 'marathi_name' => 'लोखंड बांधणी (बार बेंडिंग)'],
                            ['name' => 'Slab Casting', 'marathi_name' => 'स्लॅब ओतकाम'],
                        ]
                    ],
                ]
            ],
            [
                'name' => 'Electrical Works',
                'marathi_name' => 'इलेक्ट्रिकल कामे',
                'slug' => 'electrical',
                'icon' => 'Zap',
                'display_order' => 2,
                'subcategories' => [
                    [
                        'name' => 'House Wiring & Conduit',
                        'marathi_name' => 'घरगुती वायरिंग व पाईपलाईन',
                        'slug' => 'house-wiring',
                        'skills' => [
                            ['name' => 'Concealed Wiring', 'marathi_name' => 'कन्सील्ड (भिंतीत) वायरिंग'],
                            ['name' => 'Switchboard & MCB Fitting', 'marathi_name' => 'स्विचबोर्ड व एमसीबी बसवणे'],
                            ['name' => 'Inverter & UPS Setup', 'marathi_name' => 'इन्व्हर्टर व यूपीएस जोडणी'],
                        ]
                    ],
                    [
                        'name' => 'Appliance Repair',
                        'marathi_name' => 'विद्युत उपकरण दुरुस्ती',
                        'slug' => 'appliance-repair',
                        'skills' => [
                            ['name' => 'Ceiling Fan & Geyser Fitting', 'marathi_name' => 'फॅन व गीझर दुरुस्ती/बसवणे'],
                            ['name' => 'Water Motor & Submersible Repair', 'marathi_name' => 'पाण्याची मोटार दुरुस्ती'],
                            ['name' => 'Lighting & Chandelier Setup', 'marathi_name' => 'झूमर व डेकोरेटिव्ह लाईटिंग'],
                        ]
                    ],
                    [
                        'name' => 'Solar & Renewable',
                        'marathi_name' => 'सोलर ऊर्जा कामे',
                        'slug' => 'solar-energy',
                        'skills' => [
                            ['name' => 'Rooftop Solar Panel Installation', 'marathi_name' => 'सोलर पॅनल बसवणे'],
                            ['name' => 'Solar Water Heater Setup', 'marathi_name' => 'सोलर वॉटर हिटर'],
                        ]
                    ],
                ]
            ],
            [
                'name' => 'Plumbing & Sanitation',
                'marathi_name' => 'प्लंबिंग व जलव्यवस्थापन',
                'slug' => 'plumbing',
                'icon' => 'Droplet',
                'display_order' => 3,
                'subcategories' => [
                    [
                        'name' => 'Pipe Fitting & Drainage',
                        'marathi_name' => 'पाईप फिटिंग व ड्रेनेज',
                        'slug' => 'pipe-fitting',
                        'skills' => [
                            ['name' => 'CPVC / UPVC Pipeline', 'marathi_name' => 'पाण्याची पाईपलाईन बसवणे'],
                            ['name' => 'Drainage Unblocking & Cleaning', 'marathi_name' => 'तुंबलेली गटार व ड्रेनेज साफ करणे'],
                            ['name' => 'Water Tank Installation', 'marathi_name' => 'पाण्याची टाकी बसवणे'],
                        ]
                    ],
                    [
                        'name' => 'Sanitary & Bathroom Fitting',
                        'marathi_name' => 'सॅनिटरी व बाथरूम फिटिंग',
                        'slug' => 'sanitary-fitting',
                        'skills' => [
                            ['name' => 'Commode & Wash Basin Setup', 'marathi_name' => 'कमोड व वॉश बेसिन बसवणे'],
                            ['name' => 'Tap & Shower Leakage Repair', 'marathi_name' => 'नळ व शॉवर गळती दुरुस्ती'],
                        ]
                    ],
                ]
            ],
            [
                'name' => 'Carpentry & Furniture',
                'marathi_name' => 'सुतारकाम व फर्निचर',
                'slug' => 'carpentry',
                'icon' => 'Hammer',
                'display_order' => 4,
                'subcategories' => [
                    [
                        'name' => 'Custom Furniture',
                        'marathi_name' => 'लाकडी फर्निचर बनवणे',
                        'slug' => 'furniture-making',
                        'skills' => [
                            ['name' => 'Bed, Wardrobe & Cupboard', 'marathi_name' => 'कपाट, बेड व वॉर्डरोब बनवणे'],
                            ['name' => 'Modular Kitchen Carpentry', 'marathi_name' => 'मॉड्युलर किचन ट्रॉली'],
                            ['name' => 'Door & Window Frame Fitting', 'marathi_name' => 'दरवाजे व खिडक्यांची चौकट बसवणे'],
                        ]
                    ],
                    [
                        'name' => 'Repair & Polish',
                        'marathi_name' => 'फर्निचर दुरुस्ती व पॉलिश',
                        'slug' => 'repair-polish',
                        'skills' => [
                            ['name' => 'Wood & PU Polish', 'marathi_name' => 'लाकूड व पीयू पॉलिश'],
                            ['name' => 'Lock, Hinge & Handle Repair', 'marathi_name' => 'कुलूप व बिजागऱ्या दुरुस्ती'],
                        ]
                    ],
                ]
            ],
            [
                'name' => 'Painting & POP',
                'marathi_name' => 'रंगकाम व पीओपी',
                'slug' => 'painting',
                'icon' => 'Paintbrush',
                'display_order' => 5,
                'subcategories' => [
                    [
                        'name' => 'House Painting',
                        'marathi_name' => 'घराचे रंगकाम',
                        'slug' => 'house-painting',
                        'skills' => [
                            ['name' => 'Interior Acrylic Paint & Putty', 'marathi_name' => 'आतील रंगकाम व पुट्टी काम'],
                            ['name' => 'Exterior Weatherproof Paint', 'marathi_name' => 'बाहेरील वेदरप्रूफ रंगकाम'],
                            ['name' => 'Texture & Stencil Design', 'marathi_name' => 'टेक्सचर व डिझाईन पेंटिंग'],
                        ]
                    ],
                    [
                        'name' => 'POP & False Ceiling',
                        'marathi_name' => 'पीओपी व फॉल्स सीलिंग',
                        'slug' => 'pop-ceiling',
                        'skills' => [
                            ['name' => 'Gypsum False Ceiling', 'marathi_name' => 'जिप्सम फॉल्स सीलिंग'],
                            ['name' => 'Waterproofing & Wall Crack Treatment', 'marathi_name' => 'वॉटरप्रूफिंग व भेगा भरणे'],
                        ]
                    ],
                ]
            ],
            [
                'name' => 'Agriculture & Farm Labour',
                'marathi_name' => 'शेती व बागायती कामगार',
                'slug' => 'agriculture',
                'icon' => 'Sprout',
                'display_order' => 6,
                'subcategories' => [
                    [
                        'name' => 'Harvesting & Farm Operations',
                        'marathi_name' => 'कापणी, तोडणी व शेतकाम',
                        'slug' => 'farm-operations',
                        'skills' => [
                            ['name' => 'Sugarcane Cutting (ऊस तोडणी)', 'marathi_name' => 'ऊस तोडणी'],
                            ['name' => 'Crop Harvesting & Sowing', 'marathi_name' => 'पिके काढणी व पेरणी'],
                            ['name' => 'Weeding & Pruning (खुरपणी व छाटणी)', 'marathi_name' => 'खुरपणी व फळबाग छाटणी'],
                            ['name' => 'Tractor Driving & Ploughing', 'marathi_name' => 'ट्रॅक्टर चालवणे व नांगरणी'],
                        ]
                    ],
                ]
            ],
            [
                'name' => 'Welding & Fabrication',
                'marathi_name' => 'वेल्डिंग व फॅब्रिकेशन',
                'slug' => 'welding',
                'icon' => 'Flame',
                'display_order' => 7,
                'subcategories' => [
                    [
                        'name' => 'Metal Fabrication',
                        'marathi_name' => 'धातू व लोखंडी फॅब्रिकेशन',
                        'slug' => 'metal-fabrication',
                        'skills' => [
                            ['name' => 'Safety Door & Window Grill', 'marathi_name' => 'सेफ्टी डोअर व खिडकी ग्रील'],
                            ['name' => 'Industrial Shed & Roof Truss', 'marathi_name' => 'इंडस्ट्रियल शेड व पत्र्याचे छप्पर'],
                            ['name' => 'Arc & Argon Gas Welding', 'marathi_name' => 'आर्क व आर्गॉन गॅस वेल्डिंग'],
                        ]
                    ],
                ]
            ],
            [
                'name' => 'Cleaning & Housekeeping',
                'marathi_name' => 'स्वच्छता व घरकाम',
                'slug' => 'cleaning',
                'icon' => 'Sparkles',
                'display_order' => 8,
                'subcategories' => [
                    [
                        'name' => 'Sanitisation & Housekeeping',
                        'marathi_name' => 'घर व कार्यालय स्वच्छता',
                        'slug' => 'housekeeping',
                        'skills' => [
                            ['name' => 'Full Home Deep Cleaning', 'marathi_name' => 'संपूर्ण घर डीप क्लिनिंग'],
                            ['name' => 'Sofa & Carpet Shampoo Cleaning', 'marathi_name' => 'सोफा व कार्पेट क्लिनिंग'],
                            ['name' => 'Water Tank Sterilisation', 'marathi_name' => 'पाण्याची टाकी रासायनिक स्वच्छता'],
                        ]
                    ],
                ]
            ],
            [
                'name' => 'Logistics, Loading & Helpers',
                'marathi_name' => 'हमाली, लोडिंग व मदतनीस',
                'slug' => 'logistics-helpers',
                'icon' => 'Truck',
                'display_order' => 9,
                'subcategories' => [
                    [
                        'name' => 'Loading & Unloading (हमाली)',
                        'marathi_name' => 'हमाली व माल चढवणे-उतरवणे',
                        'slug' => 'loading-unloading',
                        'skills' => [
                            ['name' => 'Agricultural Produce Loading', 'marathi_name' => 'धान्य व शेतीमाल हमाली'],
                            ['name' => 'Construction Material Shifting', 'marathi_name' => 'बांधकाम साहित्य हलवणे'],
                            ['name' => 'Household Packers & Movers Helper', 'marathi_name' => 'घर सामान स्थलांतर मदतनीस'],
                        ]
                    ],
                ]
            ],
            [
                'name' => 'Mechanical & Automobile',
                'marathi_name' => 'मेकॅनिक व वाहन दुरुस्ती',
                'slug' => 'mechanical',
                'icon' => 'Wrench',
                'display_order' => 10,
                'subcategories' => [
                    [
                        'name' => 'Vehicle & Machine Repair',
                        'marathi_name' => 'वाहन व इंजिन दुरुस्ती',
                        'slug' => 'vehicle-repair',
                        'skills' => [
                            ['name' => 'Two-Wheeler Servicing & Engine Overhaul', 'marathi_name' => 'दुचाकी सर्व्हिसिंग व दुरुस्ती'],
                            ['name' => 'Diesel Engine & Agricultural Pump Servicing', 'marathi_name' => 'डिझेल इंजिन व शेती पंप दुरुस्ती'],
                        ]
                    ],
                ]
            ],
        ];

        foreach ($categories as $cat) {
            $categoryId = DB::table('categories')->insertGetId([
                'name' => $cat['name'],
                'marathi_name' => $cat['marathi_name'],
                'slug' => $cat['slug'],
                'icon' => $cat['icon'],
                'display_order' => $cat['display_order'],
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            foreach ($cat['subcategories'] as $sub) {
                $subcategoryId = DB::table('subcategories')->insertGetId([
                    'category_id' => $categoryId,
                    'name' => $sub['name'],
                    'marathi_name' => $sub['marathi_name'],
                    'slug' => $sub['slug'],
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                foreach ($sub['skills'] as $skill) {
                    DB::table('skills')->insert([
                        'category_id' => $categoryId,
                        'subcategory_id' => $subcategoryId,
                        'name' => $skill['name'],
                        'marathi_name' => $skill['marathi_name'],
                        'is_active' => true,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            }
        }
    }
}
