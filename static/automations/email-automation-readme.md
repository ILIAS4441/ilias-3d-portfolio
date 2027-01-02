# Email Automation (Step 2)

এই অটোমেশনে যখনই কেউ Contact Form পূরণ করে:
1. `On form submission` ফর্ম থেকে তথ্য নেয় (`NAME`, `PHONE`, `MESSAGE`)
2. `Google Sheets` (`Test Lead Tracker`) শিটে একটি নতুন সারি যোগ করে
3. `Gmail` (`Create a draft`) নিরাপদভাবে একটি ইমেইলের খসড়া (Draft) তৈরি করে রাখে

## ব্যাকআপ রাখার নিয়ম
n8n-এ ওয়ার্কফ্লো খুলে ওপরে `...` (তিন ডট) → **Download** ক্লিক করে `.json` ফাইলটি এই ফোল্ডারে সেভ করে রাখুন।
