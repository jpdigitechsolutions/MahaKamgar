<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;
use App\Models\Booking;

class TestUsersAndMarketplaceSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();
        $password = Hash::make('Password@123');

        // Look up state ID
        $state = DB::table('states')->where('code', 'MH')->first();
        $stateId = $state ? $state->id : 1;

        // Look up key districts
        $pune = DB::table('districts')->where('name', 'Pune')->first();
        $puneId = $pune ? $pune->id : 26;
        $puneTaluka = DB::table('talukas')->where('district_id', $puneId)->first();
        $puneTalukaId = $puneTaluka ? $puneTaluka->id : 1;

        $nashik = DB::table('districts')->where('name', 'Nashik')->first();
        $nashikId = $nashik ? $nashik->id : 22;
        $nashikTaluka = DB::table('talukas')->where('district_id', $nashikId)->first();
        $nashikTalukaId = $nashikTaluka ? $nashikTaluka->id : 1;

        $mumbai = DB::table('districts')->where('name', 'Mumbai Suburban')->first();
        $mumbaiId = $mumbai ? $mumbai->id : 18;
        $mumbaiTaluka = DB::table('talukas')->where('district_id', $mumbaiId)->first();
        $mumbaiTalukaId = $mumbaiTaluka ? $mumbaiTaluka->id : 1;

        $sambhajinagar = DB::table('districts')->where('name', 'Chhatrapati Sambhajinagar')->first();
        $sambhajinagarId = $sambhajinagar ? $sambhajinagar->id : 4;
        $sambhajinagarTaluka = DB::table('talukas')->where('district_id', $sambhajinagarId)->first();
        $sambhajinagarTalukaId = $sambhajinagarTaluka ? $sambhajinagarTaluka->id : 1;

        $nagpur = DB::table('districts')->where('name', 'Nagpur')->first();
        $nagpurId = $nagpur ? $nagpur->id : 19;
        $nagpurTaluka = DB::table('talukas')->where('district_id', $nagpurId)->first();
        $nagpurTalukaId = $nagpurTaluka ? $nagpurTaluka->id : 1;

        $kolhapur = DB::table('districts')->where('name', 'Kolhapur')->first();
        $kolhapurId = $kolhapur ? $kolhapur->id : 15;
        $kolhapurTaluka = DB::table('talukas')->where('district_id', $kolhapurId)->first();
        $kolhapurTalukaId = $kolhapurTaluka ? $kolhapurTaluka->id : 1;

        $ahmednagar = DB::table('districts')->where('name', 'Ahmednagar')->first();
        $ahmednagarId = $ahmednagar ? $ahmednagar->id : 1;
        $ahmednagarTaluka = DB::table('talukas')->where('district_id', $ahmednagarId)->first();
        $ahmednagarTalukaId = $ahmednagarTaluka ? $ahmednagarTaluka->id : 1;

        $thane = DB::table('districts')->where('name', 'Thane')->first();
        $thaneId = $thane ? $thane->id : 33;
        $thaneTaluka = DB::table('talukas')->where('district_id', $thaneId)->first();
        $thaneTalukaId = $thaneTaluka ? $thaneTaluka->id : 1;

        // Categories
        $catElectrical = DB::table('categories')->where('slug', 'electrical')->first();
        $catMasonry = DB::table('categories')->where('slug', 'construction-masonry')->first();
        $catPlumbing = DB::table('categories')->where('slug', 'plumbing')->first();
        $catCarpentry = DB::table('categories')->where('slug', 'carpentry')->first();
        $catPainting = DB::table('categories')->where('slug', 'painting')->first();
        $catAgri = DB::table('categories')->where('slug', 'agriculture')->first();
        $catWelding = DB::table('categories')->where('slug', 'welding')->first();
        $catHelpers = DB::table('categories')->where('slug', 'logistics-helpers')->first();

        // 1. Super Admin
        $superAdminId = DB::table('users')->insertGetId([
            'name' => 'KamgarHub SuperAdmin',
            'mobile' => '9999900000',
            'email' => 'superadmin@kamgarhub.in',
            'password' => $password,
            'role' => 'superadmin',
            'preferred_language' => 'mr',
            'status' => 'active',
            'mobile_verified_at' => $now,
            'email_verified_at' => $now,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        // 2. Admin
        $adminId = DB::table('users')->insertGetId([
            'name' => 'KamgarHub Admin',
            'mobile' => '9999911111',
            'email' => 'admin@kamgarhub.in',
            'password' => $password,
            'role' => 'admin',
            'preferred_language' => 'mr',
            'status' => 'active',
            'mobile_verified_at' => $now,
            'email_verified_at' => $now,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        // 3. Customers
        $customer1Id = DB::table('users')->insertGetId([
            'name' => 'Suresh Deshmukh (सुरेश देशमुख)',
            'mobile' => '9822000002',
            'email' => 'suresh.deshmukh@example.com',
            'password' => $password,
            'role' => 'customer',
            'customer_type' => 'individual',
            'preferred_language' => 'mr',
            'status' => 'active',
            'mobile_verified_at' => $now,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $customer2Id = DB::table('users')->insertGetId([
            'name' => 'Rahul Joshi (राहुल जोशी)',
            'mobile' => '9822000021',
            'email' => 'rahul.joshi@example.com',
            'password' => $password,
            'role' => 'customer',
            'customer_type' => 'individual',
            'preferred_language' => 'en',
            'status' => 'active',
            'mobile_verified_at' => $now,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        // 4. Contractors
        $contractor1Id = DB::table('users')->insertGetId([
            'name' => 'Pravin Jagtap (प्रवीण जगताप)',
            'mobile' => '9822000003',
            'email' => 'sai.infra@example.com',
            'password' => $password,
            'role' => 'contractor',
            'customer_type' => 'business',
            'business_name' => 'Sai Infra & Construction Pvt Ltd',
            'preferred_language' => 'mr',
            'status' => 'active',
            'mobile_verified_at' => $now,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $contractor2Id = DB::table('users')->insertGetId([
            'name' => 'Nilesh Kulkarni (निलेश कुलकर्णी)',
            'mobile' => '9822000031',
            'email' => 'shivneri.builders@example.com',
            'password' => $password,
            'role' => 'contractor',
            'customer_type' => 'contractor',
            'business_name' => 'Shivneri Builders & Developers',
            'preferred_language' => 'mr',
            'status' => 'active',
            'mobile_verified_at' => $now,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        // 5. Workers
        $workersData = [
            [
                'name' => 'Tukaram Shinde (तुकाराम शिंदे)',
                'mobile' => '9822000001',
                'email' => 'tukaram.shinde@example.com',
                'category_id' => $catElectrical ? $catElectrical->id : 2,
                'district_id' => $puneId,
                'taluka_id' => $puneTalukaId,
                'village_city' => 'Kothrud, Pune',
                'pin_code' => '411038',
                'experience_years' => 8,
                'daily_wage' => 850.00,
                'hourly_wage' => 150.00,
                'average_rating' => 4.85,
                'total_reviews' => 24,
                'about_me' => 'अनुभवी वायरमन आणि इलेक्ट्रिशियन. सर्व प्रकारचे घरगुती वायरिंग, एमसीबी आणि सोलर पॅनल जोडणीचे काम खात्रीशीर केले जाते.',
            ],
            [
                'name' => 'Vitthal Jadhav (विठ्ठल जाधव)',
                'mobile' => '9822000011',
                'email' => 'vitthal.jadhav@example.com',
                'category_id' => $catMasonry ? $catMasonry->id : 1,
                'district_id' => $nashikId,
                'taluka_id' => $nashikTalukaId,
                'village_city' => 'Panchavati, Nashik',
                'pin_code' => '422003',
                'experience_years' => 10,
                'daily_wage' => 900.00,
                'hourly_wage' => 160.00,
                'average_rating' => 4.90,
                'total_reviews' => 31,
                'about_me' => 'गवंडी कामाचा १० वर्षांचा अनुभव. वीटकाम, प्लास्टर आणि टाईल्स फिटिंग वेळेत आणि दर्जेदार पूर्ण करतो.',
            ],
            [
                'name' => 'Ganesh Gaikwad (गणेश गायकवाड)',
                'mobile' => '9822000012',
                'email' => 'ganesh.gaikwad@example.com',
                'category_id' => $catPlumbing ? $catPlumbing->id : 3,
                'district_id' => $mumbaiId,
                'taluka_id' => $mumbaiTalukaId,
                'village_city' => 'Andheri East, Mumbai',
                'pin_code' => '400069',
                'experience_years' => 6,
                'daily_wage' => 750.00,
                'hourly_wage' => 140.00,
                'average_rating' => 4.75,
                'total_reviews' => 18,
                'about_me' => 'प्लंबिंग, पाईपलाईन दुरुस्ती, वॉटर टँक व सॅनिटरी फिटिंगची कामे त्वरित व अचूक करतो.',
            ],
            [
                'name' => 'Dnyaneshwar Pawar (ज्ञानेश्वर पवार)',
                'mobile' => '9822000013',
                'email' => 'dnyaneshwar.pawar@example.com',
                'category_id' => $catCarpentry ? $catCarpentry->id : 4,
                'district_id' => $sambhajinagarId,
                'taluka_id' => $sambhajinagarTalukaId,
                'village_city' => 'CIDCO, Chhatrapati Sambhajinagar',
                'pin_code' => '431003',
                'experience_years' => 12,
                'daily_wage' => 950.00,
                'hourly_wage' => 180.00,
                'average_rating' => 4.95,
                'total_reviews' => 42,
                'about_me' => 'सुतारकाम, मॉड्युलर किचन, लाकडी कपाट व बेड बनवण्यात निपुण. फिनिशिंगची पूर्ण हमी.',
            ],
            [
                'name' => 'Santosh Chavan (संतोष चव्हाण)',
                'mobile' => '9822000014',
                'email' => 'santosh.chavan@example.com',
                'category_id' => $catPainting ? $catPainting->id : 5,
                'district_id' => $nagpurId,
                'taluka_id' => $nagpurTalukaId,
                'village_city' => 'Dharampeth, Nagpur',
                'pin_code' => '440010',
                'experience_years' => 5,
                'daily_wage' => 700.00,
                'hourly_wage' => 130.00,
                'average_rating' => 4.60,
                'total_reviews' => 12,
                'about_me' => 'इंटेरिएर व एक्सटेरिअर पेंटिंग, पुट्टी व वॉटरप्रूफिंग तज्ज्ञ.',
            ],
            [
                'name' => 'Pandurang Patil (पांडुरंग पाटील)',
                'mobile' => '9822000015',
                'email' => 'pandurang.patil@example.com',
                'category_id' => $catAgri ? $catAgri->id : 6,
                'district_id' => $kolhapurId,
                'taluka_id' => $kolhapurTalukaId,
                'village_city' => 'Shiroli, Kolhapur',
                'pin_code' => '416122',
                'experience_years' => 7,
                'daily_wage' => 600.00,
                'hourly_wage' => 100.00,
                'average_rating' => 4.80,
                'total_reviews' => 15,
                'about_me' => 'ऊस तोडणी, शेती मशागत व ट्रॅक्टर चालवण्यात कुशल कामगार.',
            ],
            [
                'name' => 'Ramesh Solanke (रमेश सोळंके)',
                'mobile' => '9822000016',
                'email' => 'ramesh.solanke@example.com',
                'category_id' => $catWelding ? $catWelding->id : 7,
                'district_id' => $ahmednagarId,
                'taluka_id' => $ahmednagarTalukaId,
                'village_city' => 'Sangamner, Ahmednagar',
                'pin_code' => '422605',
                'experience_years' => 9,
                'daily_wage' => 850.00,
                'hourly_wage' => 150.00,
                'average_rating' => 4.70,
                'total_reviews' => 19,
                'about_me' => 'ग्रील, गेट व शेड वेल्डिंग फॅब्रिकेशनची सर्व कामे अचूक मापात करतो.',
            ],
            [
                'name' => 'Anand More (आनंद मोरे)',
                'mobile' => '9822000017',
                'email' => 'anand.more@example.com',
                'category_id' => $catHelpers ? $catHelpers->id : 9,
                'district_id' => $thaneId,
                'taluka_id' => $thaneTalukaId,
                'village_city' => 'Kalyan West, Thane',
                'pin_code' => '421301',
                'experience_years' => 4,
                'daily_wage' => 650.00,
                'hourly_wage' => 110.00,
                'average_rating' => 4.65,
                'total_reviews' => 8,
                'about_me' => 'हमाली, लोडिंग-अनलोडिंग व बांधकाम साहित्य स्थलांतर मदतनीस.',
            ],
        ];

        $workerUserIds = [];

        foreach ($workersData as $w) {
            $userId = DB::table('users')->insertGetId([
                'name' => $w['name'],
                'mobile' => $w['mobile'],
                'email' => $w['email'],
                'password' => $password,
                'role' => 'worker',
                'preferred_language' => 'mr',
                'status' => 'active',
                'mobile_verified_at' => $now,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            $workerProfileId = DB::table('worker_profiles')->insertGetId([
                'user_id' => $userId,
                'category_id' => $w['category_id'],
                'experience_years' => $w['experience_years'],
                'about_me' => $w['about_me'],
                'gender' => 'male',
                'daily_wage' => $w['daily_wage'],
                'hourly_wage' => $w['hourly_wage'],
                'is_wage_negotiable' => true,
                'working_radius_km' => 30,
                'state_id' => $stateId,
                'district_id' => $w['district_id'],
                'taluka_id' => $w['taluka_id'],
                'village_city' => $w['village_city'],
                'pin_code' => $w['pin_code'],
                'availability_status' => 'available_now',
                'verification_status' => 'verified',
                'verified_at' => $now,
                'verified_by' => $adminId,
                'average_rating' => $w['average_rating'],
                'total_reviews' => $w['total_reviews'],
                'profile_completion_percentage' => 95,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            // Add sample skills
            $skills = DB::table('skills')->where('category_id', $w['category_id'])->limit(3)->get();
            foreach ($skills as $s) {
                DB::table('worker_skills')->insert([
                    'worker_profile_id' => $workerProfileId,
                    'skill_id' => $s->id,
                ]);
            }

            // Add verified document
            DB::table('worker_documents')->insert([
                'worker_profile_id' => $workerProfileId,
                'document_type' => 'aadhaar',
                'document_number' => 'XXXX-XXXX-4589',
                'file_path' => 'documents/aadhaar_sample.pdf',
                'verification_status' => 'verified',
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            $workerUserIds[] = $userId;
        }

        // 6. Seed Hiring Requests
        $req1Id = DB::table('hiring_requests')->insertGetId([
            'request_type' => 'group',
            'customer_id' => $contractor1Id,
            'category_id' => $catMasonry ? $catMasonry->id : 1,
            'title' => 'Need 6 Masons & 8 Helpers for Residential Project in Pune',
            'description' => 'आम्हाला कात्रज, पुणे येथील साईटवर १० दिवसांसाठी ६ अनुभवी गवंडी आणि ८ मदतनीस हवे आहेत. वेळेवर दैनिक हजेरी.',
            'district_id' => $puneId,
            'taluka_id' => $puneTalukaId,
            'work_address' => 'Katraj Bypass Road, Pune',
            'pin_code' => '411046',
            'start_date' => Carbon::now()->addDays(3)->toDateString(),
            'duration_days' => 10,
            'offered_wage' => 900.00,
            'wage_type' => 'daily',
            'workers_needed' => 14,
            'workers_confirmed' => 2,
            'status' => 'open',
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $req2Id = DB::table('hiring_requests')->insertGetId([
            'request_type' => 'individual',
            'customer_id' => $customer1Id,
            'target_worker_id' => $workerUserIds[0], // Tukaram
            'category_id' => $catElectrical ? $catElectrical->id : 2,
            'title' => '3 BHK Flat Concealed Wiring in Nashik Road',
            'description' => 'नवीन फ्लॅटसाठी पूर्ण वायरिंग आणि एमसीबी बॉक्स फिटिंग करायचे आहे.',
            'district_id' => $nashikId,
            'taluka_id' => $nashikTalukaId,
            'work_address' => 'Flat 402, Anand Heights, Nashik Road',
            'pin_code' => '422101',
            'start_date' => Carbon::now()->addDays(2)->toDateString(),
            'duration_days' => 3,
            'offered_wage' => 850.00,
            'wage_type' => 'daily',
            'workers_needed' => 1,
            'workers_confirmed' => 1,
            'status' => 'filled',
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        // 7. Seed Applications
        DB::table('booking_applications')->insert([
            'hiring_request_id' => $req1Id,
            'worker_id' => $workerUserIds[1], // Vitthal
            'proposed_wage' => 900.00,
            'notes' => 'आम्ही ३ कारागीर एकत्र येऊ शकतो. संपर्क करा.',
            'status' => 'accepted',
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        // 8. Seed Bookings & History
        $booking1Id = DB::table('bookings')->insertGetId([
            'booking_number' => Booking::generateBookingNumber(),
            'hiring_request_id' => $req2Id,
            'customer_id' => $customer1Id,
            'worker_id' => $workerUserIds[0], // Tukaram
            'work_title' => 'Concealed Wiring & Switchboard Setup',
            'start_date' => Carbon::now()->subDays(5)->toDateString(),
            'duration_days' => 2,
            'daily_wage' => 850.00,
            'total_estimated_amount' => 1700.00,
            'status' => 'completed',
            'completed_at' => Carbon::now()->subDays(3),
            'created_at' => Carbon::now()->subDays(6),
            'updated_at' => Carbon::now()->subDays(3),
        ]);

        DB::table('booking_status_history')->insert([
            ['booking_id' => $booking1Id, 'from_status' => null, 'to_status' => 'pending', 'changed_by' => $customer1Id, 'comment' => 'बुकिंग नोंदवली', 'created_at' => Carbon::now()->subDays(6)],
            ['booking_id' => $booking1Id, 'from_status' => 'pending', 'to_status' => 'accepted', 'changed_by' => $workerUserIds[0], 'comment' => 'कामगाराने काम स्वीकारले', 'created_at' => Carbon::now()->subDays(5)],
            ['booking_id' => $booking1Id, 'from_status' => 'accepted', 'to_status' => 'in_progress', 'changed_by' => $workerUserIds[0], 'comment' => 'काम सुरू झाले', 'created_at' => Carbon::now()->subDays(4)],
            ['booking_id' => $booking1Id, 'from_status' => 'in_progress', 'to_status' => 'completed', 'changed_by' => $customer1Id, 'comment' => 'काम समाधानकारक पूर्ण झाले', 'created_at' => Carbon::now()->subDays(3)],
        ]);

        // Review
        DB::table('reviews')->insert([
            'booking_id' => $booking1Id,
            'customer_id' => $customer1Id,
            'worker_id' => $workerUserIds[0],
            'rating' => 5,
            'review_text' => 'तुकारामजींनी वेळेवर आणि अतिशय स्वच्छ वायरिंग केले. कामात खूप प्रामाणिक आहेत. नक्की शिफारस करतो!',
            'status' => 'approved',
            'created_at' => Carbon::now()->subDays(3),
            'updated_at' => Carbon::now()->subDays(3),
        ]);

        // Active Booking for Vitthal
        $booking2Id = DB::table('bookings')->insertGetId([
            'booking_number' => Booking::generateBookingNumber(),
            'hiring_request_id' => $req1Id,
            'customer_id' => $contractor1Id,
            'worker_id' => $workerUserIds[1], // Vitthal
            'work_title' => 'Masonry Plaster Work - Katraj Site',
            'start_date' => Carbon::now()->toDateString(),
            'duration_days' => 5,
            'daily_wage' => 900.00,
            'total_estimated_amount' => 4500.00,
            'status' => 'in_progress',
            'created_at' => Carbon::now()->subDay(),
            'updated_at' => Carbon::now(),
        ]);

        DB::table('booking_status_history')->insert([
            ['booking_id' => $booking2Id, 'from_status' => null, 'to_status' => 'pending', 'changed_by' => $contractor1Id, 'comment' => 'ग्रुप हायरिंग अंतर्गत काम दिले', 'created_at' => Carbon::now()->subDay()],
            ['booking_id' => $booking2Id, 'from_status' => 'pending', 'to_status' => 'accepted', 'changed_by' => $workerUserIds[1], 'comment' => 'कामगाराने काम स्वीकारले', 'created_at' => Carbon::now()->subHours(12)],
            ['booking_id' => $booking2Id, 'from_status' => 'accepted', 'to_status' => 'in_progress', 'changed_by' => $workerUserIds[1], 'comment' => 'काम सुरू झाले', 'created_at' => Carbon::now()],
        ]);

        // 9. Platform Settings
        $settings = [
            ['key' => 'platform_name', 'value' => 'KamgarHub (कामगारहब)', 'type' => 'string', 'description' => 'Platform display name'],
            ['key' => 'operator_name', 'value' => 'JP DigiTech Solutions', 'type' => 'string', 'description' => 'Operating private entity'],
            ['key' => 'support_email', 'value' => 'support@jpdigitechsolutions.com', 'type' => 'string', 'description' => 'Helpdesk email address'],
            ['key' => 'min_daily_wage', 'value' => '400', 'type' => 'integer', 'description' => 'Minimum allowable daily wage in INR'],
            ['key' => 'enable_sms_otp', 'value' => 'true', 'type' => 'boolean', 'description' => 'Toggle SMS gateway vs mock OTP in dev'],
        ];

        foreach ($settings as $s) {
            DB::table('settings')->insert($s);
        }
    }
}
